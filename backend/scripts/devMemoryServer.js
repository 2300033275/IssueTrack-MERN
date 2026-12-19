/**
 * Local development helper that boots a real temporary MongoDB (mongod) process
 * using mongodb-memory-server when no external MongoDB instance is running.
 * Note: Data is ephemeral and cleared when this process stops.
 * For persistent storage, run `npm run dev` with MONGODB_URI pointing to a local
 * mongod installation, Docker container, or MongoDB Atlas cluster.
 */
require('dotenv').config();
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../app');
const { connectDB, disconnectDB } = require('../config/db');
const { seedData } = require('./seed');

const PORT = Number(process.env.PORT) || 5000;

if (!process.env.JWT_SECRET) {
  console.error('Fatal Error: JWT_SECRET environment variable is missing.');
  process.exit(1);
}

let server;
let mongoServer;

const start = async () => {
  mongoServer = await MongoMemoryServer.create({
    instance: { dbName: 'issuetrack' },
  });
  const uri = mongoServer.getUri('issuetrack');

  await connectDB(uri);
  console.log(`In-memory MongoDB running at ${uri} (real mongod binary, ephemeral data)`);

  if (process.argv.includes('--seed')) {
    await seedData({ skipConnect: true });
  }

  server = app.listen(PORT, () => {
    console.log(`IssueTrack API listening on http://localhost:${PORT} (memory DB mode)`);
  });
};

const shutdown = async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
  if (mongoServer) {
    await mongoServer.stop();
  }
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start().catch((err) => {
  console.error('Failed to start memory-DB dev server:', err);
  process.exit(1);
});
