process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_for_issuetrack_integration_suite_12345';
process.env.JWT_EXPIRES_IN = '1h';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');

let mongoServer;
let httpServer;
let baseUrl;

const request = async (path, options = {}) => {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  const res = await fetch(`${baseUrl}${path}`, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = await res.json();
  return { status: res.status, data };
};

describe('IssueTrack REST API Integration Tests', () => {
  let userAToken;
  let userBToken;
  let userAId;
  let createdIssueId;

  before(async () => {
    mongoServer = await MongoMemoryServer.create({
      instance: { dbName: 'issuetrack_test' },
    });
    await connectDB(mongoServer.getUri('issuetrack_test'));

    await new Promise((resolve) => {
      httpServer = app.listen(0, '127.0.0.1', () => {
        const { port } = httpServer.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (httpServer) {
      await new Promise((resolve) => httpServer.close(resolve));
    }
    await disconnectDB();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it('GET /api/health returns healthy status', async () => {
    const res = await request('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
  });

  it('rejects unauthenticated access to protected endpoints (401)', async () => {
    const resIssues = await request('/api/issues');
    assert.equal(resIssues.status, 401);

    const resStats = await request('/api/issues/stats');
    assert.equal(resStats.status, 401);

    const resMe = await request('/api/auth/me');
    assert.equal(resMe.status, 401);

    const resBadToken = await request('/api/issues', { token: 'invalid.jwt.token' });
    assert.equal(resBadToken.status, 401);
  });

  it('registers User A, hashes password with bcrypt, and returns JWT', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Developer',
        email: 'alice@example.com',
        password: 'Password123!',
        jobTitle: 'Backend Engineer',
      },
    });

    assert.equal(res.status, 201);
    assert.equal(res.data.success, true);
    assert.ok(res.data.data.token);
    assert.equal(res.data.data.user.email, 'alice@example.com');
    assert.equal(res.data.data.user.password, undefined);

    userAToken = res.data.data.token;
    userAId = res.data.data.user._id;

    // Verify password is hashed in MongoDB
    const storedUser = await User.findById(userAId).select('+password');
    assert.notEqual(storedUser.password, 'Password123!');
    assert.ok(storedUser.password.startsWith('$2'));
  });

  it('prevents duplicate email registration (409) and validates input (400)', async () => {
    const dup = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Alice Clone',
        email: 'ALICE@example.com',
        password: 'Password123!',
      },
    });
    assert.equal(dup.status, 409);

    const invalid = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'A',
        email: 'not-an-email',
        password: '123',
      },
    });
    assert.equal(invalid.status, 400);
  });

  it('logs in User A and rejects wrong credentials (401)', async () => {
    const wrong = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alice@example.com', password: 'WrongPassword' },
    });
    assert.equal(wrong.status, 401);

    const ok = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alice@example.com', password: 'Password123!' },
    });
    assert.equal(ok.status, 200);
    assert.ok(ok.data.data.token);
    assert.equal(ok.data.data.user.password, undefined);
  });

  it('registers User B for ownership authorization checks', async () => {
    const res = await request('/api/auth/register', {
      method: 'POST',
      body: {
        name: 'Bob Reviewer',
        email: 'bob@example.com',
        password: 'Password123!',
      },
    });
    assert.equal(res.status, 201);
    userBToken = res.data.data.token;
  });

  it('creates an issue for User A and validates required fields', async () => {
    const invalid = await request('/api/issues', {
      method: 'POST',
      token: userAToken,
      body: { title: 'ab', description: 'short', category: 'Invalid', priority: 'Extreme' },
    });
    assert.equal(invalid.status, 400);

    const created = await request('/api/issues', {
      method: 'POST',
      token: userAToken,
      body: {
        title: 'API login latency spike [prod]',
        description: 'Response times for POST /api/auth/login exceeded 2s during peak traffic.',
        category: 'Performance',
        priority: 'High',
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.data.issue.status, 'Open');
    assert.equal(created.data.data.issue.isOwner, true);
    assert.equal(created.data.data.issue.createdBy.email, 'alice@example.com');
    createdIssueId = created.data.data.issue._id;

    // Create a second issue for search/filter checks
    const second = await request('/api/issues', {
      method: 'POST',
      token: userAToken,
      body: {
        title: 'Fix sidebar active state highlight',
        description: 'Active navigation item in sidebar should have crisp accent styling.',
        category: 'UI/UX',
        priority: 'Low',
      },
    });
    assert.equal(second.status, 201);
  });

  it('lists issues, supports regex-safe title search and filters', async () => {
    const all = await request('/api/issues', { token: userAToken });
    assert.equal(all.status, 200);
    assert.equal(all.data.data.issues.length, 2);

    // Search including regex characters [prod]
    const search = await request('/api/issues?search=%5Bprod%5D', { token: userAToken });
    assert.equal(search.status, 200);
    assert.equal(search.data.data.issues.length, 1);
    assert.equal(search.data.data.issues[0]._id, createdIssueId);

    const byPriority = await request('/api/issues?priority=Low', { token: userAToken });
    assert.equal(byPriority.status, 200);
    assert.equal(byPriority.data.data.issues.length, 1);

    const byCategory = await request('/api/issues?category=Performance', { token: userAToken });
    assert.equal(byCategory.status, 200);
    assert.equal(byCategory.data.data.issues.length, 1);

    const byStatusEmpty = await request('/api/issues?status=Resolved', { token: userAToken });
    assert.equal(byStatusEmpty.status, 200);
    assert.equal(byStatusEmpty.data.data.issues.length, 0);
  });

  it('allows viewing issue details and rejects malformed ObjectId (400)', async () => {
    const badId = await request('/api/issues/not-a-valid-id', { token: userAToken });
    assert.equal(badId.status, 400);

    const detail = await request(`/api/issues/${createdIssueId}`, { token: userBToken });
    assert.equal(detail.status, 200);
    assert.equal(detail.data.data.issue.isOwner, false);
  });

  it('enforces authorization: blocks User B from modifying or deleting User A issue (403)', async () => {
    const editRes = await request(`/api/issues/${createdIssueId}`, {
      method: 'PUT',
      token: userBToken,
      body: { title: 'Unauthorized edit attempt' },
    });
    assert.equal(editRes.status, 403);

    const statusRes = await request(`/api/issues/${createdIssueId}/status`, {
      method: 'PATCH',
      token: userBToken,
      body: { status: 'Resolved' },
    });
    assert.equal(statusRes.status, 403);

    const deleteRes = await request(`/api/issues/${createdIssueId}`, {
      method: 'DELETE',
      token: userBToken,
    });
    assert.equal(deleteRes.status, 403);
  });

  it('allows User A to edit issue, update status, and reflects changes in dashboard stats', async () => {
    const editRes = await request(`/api/issues/${createdIssueId}`, {
      method: 'PUT',
      token: userAToken,
      body: {
        title: 'API login latency spike [resolved]',
        priority: 'Medium',
      },
    });
    assert.equal(editRes.status, 200);
    assert.equal(editRes.data.data.issue.priority, 'Medium');

    const statusRes = await request(`/api/issues/${createdIssueId}/status`, {
      method: 'PATCH',
      token: userAToken,
      body: { status: 'Resolved' },
    });
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.data.data.issue.status, 'Resolved');
    assert.ok(statusRes.data.data.issue.resolvedAt);

    const stats = await request('/api/issues/stats', { token: userAToken });
    assert.equal(stats.status, 200);
    assert.equal(stats.data.data.summary.total, 2);
    assert.equal(stats.data.data.summary.open, 1);
    assert.equal(stats.data.data.summary.inProgress, 0);
    assert.equal(stats.data.data.summary.resolved, 1);
    assert.equal(stats.data.data.summary.resolutionRate, 50);
    assert.equal(stats.data.data.prioritySummary.Medium, 1);
    assert.equal(stats.data.data.prioritySummary.Low, 1);
    assert.equal(stats.data.data.recentIssues.length, 2);

    // Scope=mine for User B should show 0
    const statsB = await request('/api/issues/stats?scope=mine', { token: userBToken });
    assert.equal(statsB.status, 200);
    assert.equal(statsB.data.data.summary.total, 0);
  });

  it('supports user profile update and password change', async () => {
    const updateProfile = await request('/api/users/me', {
      method: 'PUT',
      token: userAToken,
      body: { jobTitle: 'Lead Backend Engineer' },
    });
    assert.equal(updateProfile.status, 200);
    assert.equal(updateProfile.data.data.user.jobTitle, 'Lead Backend Engineer');

    const wrongPwd = await request('/api/users/me/password', {
      method: 'PUT',
      token: userAToken,
      body: { currentPassword: 'wrong', newPassword: 'NewPassword456!' },
    });
    assert.equal(wrongPwd.status, 401);

    const okPwd = await request('/api/users/me/password', {
      method: 'PUT',
      token: userAToken,
      body: { currentPassword: 'Password123!', newPassword: 'NewPassword456!' },
    });
    assert.equal(okPwd.status, 200);

    const relogin = await request('/api/auth/login', {
      method: 'POST',
      body: { email: 'alice@example.com', password: 'NewPassword456!' },
    });
    assert.equal(relogin.status, 200);
  });

  it('allows User A to delete their issue and returns 404 thereafter', async () => {
    const del = await request(`/api/issues/${createdIssueId}`, {
      method: 'DELETE',
      token: userAToken,
    });
    assert.equal(del.status, 200);

    const missing = await request(`/api/issues/${createdIssueId}`, {
      token: userAToken,
    });
    assert.equal(missing.status, 404);
  });

  it('logout endpoint succeeds for authenticated user', async () => {
    const res = await request('/api/auth/logout', {
      method: 'POST',
      token: userAToken,
    });
    assert.equal(res.status, 200);
    assert.equal(res.data.success, true);
  });
});
