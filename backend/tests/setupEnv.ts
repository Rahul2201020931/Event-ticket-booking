// Runs before every test file: provides the config that src/config/env.ts requires,
// so tests never depend on a developer's local .env file.
process.env.NODE_ENV = 'test';
process.env.MONGO_URI ??= 'mongodb://127.0.0.1:27017/unused-in-tests';
process.env.JWT_SECRET ??= 'test-secret-do-not-use-in-production';
process.env.JWT_EXPIRES_IN ??= '1d';
process.env.CLIENT_URL ??= 'http://localhost:5173';
// Minimum bcrypt cost keeps password hashing fast in tests; production uses the default.
process.env.BCRYPT_ROUNDS ??= '4';
