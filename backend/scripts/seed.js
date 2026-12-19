require('dotenv').config();
const { connectDB, disconnectDB } = require('../config/db');
const User = require('../models/User');
const { Issue } = require('../models/Issue');

const seedData = async ({ skipConnect = false } = {}) => {
  if (!skipConnect) {
    await connectDB();
  }

  const demoPassword = 'Password@123';

  let alice = await User.findOne({ email: 'ananya.sharma@issuetrack.io' });
  if (!alice) {
    alice = await User.create({
      name: 'Ananya Sharma',
      email: 'ananya.sharma@issuetrack.io',
      password: demoPassword,
      jobTitle: 'Senior Backend Engineer',
    });
  }

  let rohan = await User.findOne({ email: 'rohan.verma@issuetrack.io' });
  if (!rohan) {
    rohan = await User.create({
      name: 'Rohan Verma',
      email: 'rohan.verma@issuetrack.io',
      password: demoPassword,
      jobTitle: 'Frontend Engineer',
    });
  }

  const existingCount = await Issue.countDocuments();
  if (existingCount > 0) {
    console.log(`Database already contains ${existingCount} issues. Skipping issue seeding.`);
    if (!skipConnect) await disconnectDB();
    return;
  }

  const sampleIssues = [
    {
      title: 'Fix JWT refresh failure after idle session timeout',
      description:
        'Users who leave the dashboard open for more than 15 minutes occasionally encounter a 401 error without being redirected cleanly to the sign-in screen. Need to audit token expiration handling and Axios interceptor response checks.',
      category: 'Security',
      priority: 'High',
      status: 'Open',
      createdBy: alice._id,
    },
    {
      title: 'Optimize MongoDB aggregation pipeline for dashboard stats',
      description:
        'The dashboard summary endpoint scans unindexed fields when issue volume grows beyond 5,000 documents. Verify compound indexes on status, priority, and createdBy and benchmark response latency.',
      category: 'Database',
      priority: 'High',
      status: 'In Progress',
      createdBy: alice._id,
    },
    {
      title: 'Add keyboard shortcut support for creating a new issue',
      description:
        'Power users would like to press a quick shortcut key to jump directly into the Create Issue workflow from the dashboard or issues listing page.',
      category: 'Feature',
      priority: 'Low',
      status: 'Open',
      createdBy: rohan._id,
    },
    {
      title: 'Improve mobile table spacing on issue listing page',
      description:
        'On viewports narrower than 480px, action icons slightly crowd the status selector. Switch to the stacked mobile card layout consistently across small screens.',
      category: 'UI/UX',
      priority: 'Medium',
      status: 'Resolved',
      createdBy: rohan._id,
    },
    {
      title: 'Reduce initial bundle size of analytics dashboard',
      description:
        'Audit third-party imports and confirm tree-shaking is working properly in Vite production builds to bring the initial JS bundle below 250 kB gzipped.',
      category: 'Performance',
      priority: 'Medium',
      status: 'In Progress',
      createdBy: rohan._id,
    },
    {
      title: 'Handle duplicate email registration with clear inline feedback',
      description:
        'When a user attempts to register with an existing email address, return HTTP 409 with a descriptive message and highlight the email field in the registration form.',
      category: 'Backend',
      priority: 'Medium',
      status: 'Resolved',
      createdBy: alice._id,
    },
    {
      title: 'Search input fails to match titles containing regex characters',
      description:
        'Entering characters such as "[" or "(" into the issue title search box throws a MongoDB regular expression syntax error. Escape special regex tokens before building the query filter.',
      category: 'Bug',
      priority: 'High',
      status: 'Resolved',
      createdBy: alice._id,
    },
    {
      title: 'Document REST API error codes and sample payloads in README',
      description:
        'Add clear documentation for 400, 401, 403, 404, and 409 responses so reviewers can quickly verify validation and authorization behavior during technical assessment.',
      category: 'Documentation',
      priority: 'Low',
      status: 'Open',
      createdBy: rohan._id,
    },
  ];

  await Issue.insertMany(sampleIssues);
  console.log(`Seeded ${sampleIssues.length} issues for 2 users.`);
  console.log('Sample credentials:');
  console.log(`  1) ananya.sharma@issuetrack.io / ${demoPassword}`);
  console.log(`  2) rohan.verma@issuetrack.io   / ${demoPassword}`);

  if (!skipConnect) {
    await disconnectDB();
  }
};

if (require.main === module) {
  seedData().catch((err) => {
    console.error('Seeding failed:', err);
    process.exit(1);
  });
}

module.exports = { seedData };
