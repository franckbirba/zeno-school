import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { beforeAll, afterAll, afterEach } from 'vitest';

let mongod;

beforeAll(async () => {
  // Set test environment variables BEFORE any app code loads
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'test-jwt-secret-for-api-testing';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.PERMIFY_ENABLED = 'false';

  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
});

afterEach(async () => {
  // Clean all collections between tests (parallel for speed)
  const collections = mongoose.connection.collections;
  await Promise.all(Object.values(collections).map(col => col.deleteMany({})));
}, 60000);

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});
