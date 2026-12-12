import os from 'os';
import mongoose from 'mongoose';
import { MongoMemoryReplSet } from 'mongodb-memory-server';

/**
 * Gives the calling test file its own fresh in-memory MongoDB.
 * A single-node replica set is used (not a standalone server) because
 * bookings and cancellations rely on transactions, which need a replica set.
 * Collections are wiped after every test so tests stay independent.
 */
export function useTestDb(): void {
  let replSet: MongoMemoryReplSet;

  beforeAll(async () => {
    replSet = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
    await mongoose.connect(replSet.getUri(), {
      // The MongoDB driver loads `os` via dynamic import(), which Jest's CommonJS
      // sandbox does not support; the handshake then lacks driver metadata and the
      // server rejects it. Passing `os` directly sidesteps that. Test-only concern.
      runtimeAdapters: { os },
    });
    // Make sure unique indexes exist before tests rely on them.
    await Promise.all(Object.values(mongoose.models).map((m) => m.syncIndexes()));
  });

  afterEach(async () => {
    const collections = await mongoose.connection.db!.collections();
    await Promise.all(collections.map((c) => c.deleteMany({})));
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await replSet.stop();
  });
}
