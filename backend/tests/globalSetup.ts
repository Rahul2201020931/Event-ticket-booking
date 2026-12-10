import { MongoMemoryServer } from 'mongodb-memory-server';
import type { TestProject } from 'vitest/node';

/**
 * Starts one throwaway mongod process for the whole test run. It is a real
 * MongoDB server (on a temporary data directory), so tests exercise genuine
 * queries, indexes and atomic updates.
 * Set MONGOMS_SYSTEM_BINARY to reuse a locally installed mongod.
 */
let server: MongoMemoryServer;

export async function setup(project: TestProject) {
  server = await MongoMemoryServer.create();
  project.provide('mongoUri', server.getUri());
}

export async function teardown() {
  await server?.stop();
}

declare module 'vitest' {
  export interface ProvidedContext {
    mongoUri: string;
  }
}
