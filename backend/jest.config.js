/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  // First run downloads a MongoDB binary for mongodb-memory-server.
  testTimeout: 60000,
  collectCoverageFrom: ['src/**/*.ts', '!src/server.ts'],
  setupFiles: ['<rootDir>/tests/setupEnv.ts'],
  coverageReporters: ['text', 'text-summary', 'lcov'],
};
