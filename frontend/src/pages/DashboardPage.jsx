import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  CircleDot,
  Clock,
  CheckCircle2,
  ArrowRight,
  Plus,
  Inbox,
} from 'lucide-react';
import { issueService } from '../services/issueService';
import { useAuth } from '../context/AuthContext';
import SummaryCard from '../components/SummaryCard';
import { StatusBadge, PriorityBadge, CategoryBadge } from '../components/Badges';
import { LoadingSpinner, EmptyState } from '../components/StateViews';
import ErrorBanner from '../components/ErrorBanner';
import { formatRelativeTime, getErrorMessage } from '../utils/format';

const DashboardPage = () => {
  const { user } = useAuth();
  const [scope, setScope] = useState('all');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await issueService.getStats(scope);
      setStats(data);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load dashboard statistics.'));
    } finally {
      setLoading(false);
    }
  }, [scope]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  if (loading && !stats) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  const summary = stats?.summary || {
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    myIssues: 0,
    resolutionRate: 0,
  };
  const priority = stats?.prioritySummary || { Low: 0, Medium: 0, High: 0 };
  const categories = stats?.categorySummary || [];
  const recentIssues = stats?.recentIssues || [];

  const pct = (count) => (summary.total > 0 ? Math.round((count / summary.total) * 100) : 0);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-heading">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}
          </h1>
          <p className="page-subheading">
            Monitor issue status, priority distribution, and recent team updates.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="segmented-control" role="tablist" aria-label="Dashboard scope">
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'all'}
              className={`segmented-btn ${scope === 'all' ? 'active' : ''}`}
              onClick={() => setScope('all')}
            >
              All Issues
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={scope === 'mine'}
              className={`segmented-btn ${scope === 'mine' ? 'active' : ''}`}
              onClick={() => setScope('mine')}
            >
              My Issues
            </button>
          </div>
          <Link to="/issues/new" className="btn btn-primary">
            <Plus size={16} />
            <span>Report Issue</span>
          </Link>
        </div>
      </div>

      <ErrorBanner message={error} onRetry={fetchStats} />

      <section className="stats-grid" aria-label="Issue summary metrics">
        <SummaryCard
          label="Total Issues"
          value={summary.total}
          subtitle={`${summary.myIssues} reported by you`}
          icon={Layers}
          tone="slate"
        />
        <SummaryCard
          label="Open Issues"
          value={summary.open}
          subtitle={`${pct(summary.open)}% awaiting action`}
          icon={CircleDot}
          tone="blue"
        />
        <SummaryCard
          label="In Progress"
          value={summary.inProgress}
          subtitle={`${pct(summary.inProgress)}% actively tracked`}
          icon={Clock}
          tone="amber"
        />
        <SummaryCard
          label="Resolved Issues"
          value={summary.resolved}
          subtitle={`${summary.resolutionRate}% resolution rate`}
          icon={CheckCircle2}
          tone="green"
        />
      </section>

      <div className="dashboard-grid">
        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title">Recent Issues</h2>
              <p className="card-subtitle">
                Latest {scope === 'mine' ? 'issues you reported' : 'workspace issues'}
              </p>
            </div>
            <Link
              to={scope === 'mine' ? '/issues?scope=mine' : '/issues'}
              className="btn btn-ghost btn-sm"
            >
              <span>View all</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          {recentIssues.length === 0 ? (
            <EmptyState
              icon={Inbox}
              title="No issues yet"
              description="Create your first issue to start tracking progress on the dashboard."
              action={
                <Link to="/issues/new" className="btn btn-primary btn-sm">
                  <Plus size={14} />
                  <span>Create Issue</span>
                </Link>
              }
            />
          ) : (
            <>
              <div className="table-responsive desktop-only">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Issue</th>
                      <th>Priority</th>
                      <th>Status</th>
                      <th>Updated</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentIssues.map((issue) => (
                      <tr key={issue._id}>
                        <td className="issue-title-cell">
                          <Link to={`/issues/${issue._id}`} className="issue-link">
                            {issue.title}
                          </Link>
                          <div className="issue-meta-sub">
                            {issue.category} &middot; {issue.createdBy?.name || 'Unknown'}
                          </div>
                        </td>
                        <td>
                          <PriorityBadge priority={issue.priority} />
                        </td>
                        <td>
                          <StatusBadge status={issue.status} />
                        </td>
                        <td className="text-muted" style={{ whiteSpace: 'nowrap', fontSize: 12.5 }}>
                          {formatRelativeTime(issue.createdAt)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="mobile-issue-list">
                {recentIssues.map((issue) => (
                  <div key={issue._id} className="mobile-issue-card">
                    <Link to={`/issues/${issue._id}`} className="issue-link">
                      {issue.title}
                    </Link>
                    <div className="mobile-issue-badges">
                      <StatusBadge status={issue.status} />
                      <PriorityBadge priority={issue.priority} />
                      <CategoryBadge category={issue.category} />
                    </div>
                    <div className="issue-meta-sub">
                      {issue.createdBy?.name || 'Unknown'} &middot; {formatRelativeTime(issue.createdAt)}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        <div className="dashboard-side-stack">
          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Priority Summary</h2>
                <p className="card-subtitle">Breakdown by urgency level</p>
              </div>
            </div>
            <div className="card-body">
              <div className="progress-list">
                {[
                  { key: 'High', label: 'High Priority', cls: 'high' },
                  { key: 'Medium', label: 'Medium Priority', cls: 'medium' },
                  { key: 'Low', label: 'Low Priority', cls: 'low' },
                ].map((item) => {
                  const count = priority[item.key] || 0;
                  const width = pct(count);
                  return (
                    <div key={item.key} className="progress-item">
                      <div className="progress-row">
                        <span style={{ fontWeight: 500 }}>{item.label}</span>
                        <span className="text-muted tabular-nums">
                          {count} ({width}%)
                        </span>
                      </div>
                      <div className="progress-track">
                        <div
                          className={`progress-fill ${item.cls}`}
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">Resolution Progress</h2>
                <p className="card-subtitle">Overall completion status</p>
              </div>
            </div>
            <div className="card-body">
              <div className="resolution-summary">
                <span className="resolution-rate tabular-nums">{summary.resolutionRate}%</span>
                <span className="text-muted tabular-nums" style={{ fontSize: 12.5 }}>
                  {summary.resolved} of {summary.total} resolved
                </span>
              </div>
              <div className="progress-track" style={{ height: 10 }}>
                <div
                  className="progress-fill resolved"
                  style={{ width: `${summary.resolutionRate}%` }}
                />
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <div>
                <h2 className="card-title">By Category</h2>
                <p className="card-subtitle">Active distribution</p>
              </div>
            </div>
            <div className="card-body">
              {categories.length === 0 ? (
                <p className="text-muted" style={{ fontSize: 13 }}>
                  Categories will appear once issues are created.
                </p>
              ) : (
                <div className="category-list">
                  {categories.map((item) => (
                    <Link
                      key={item.category}
                      to={`/issues?category=${encodeURIComponent(item.category)}`}
                      className="category-row"
                    >
                      <span>{item.category}</span>
                      <span className="category-count">{item.count}</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </>
  );
};

export default DashboardPage;
