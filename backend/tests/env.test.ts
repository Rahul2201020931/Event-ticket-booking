import { loadEnv } from '../src/config/env';

const valid = {
  MONGO_URI: 'mongodb://localhost/x',
  JWT_SECRET: 'secret',
  JWT_EXPIRES_IN: '1d',
  CLIENT_URL: 'http://localhost:5173',
};

describe('loadEnv', () => {
  it('parses a valid environment and defaults PORT to 4000', () => {
    const env = loadEnv(valid);

    expect(env.PORT).toBe(4000);
    expect(env.JWT_SECRET).toBe('secret');
  });

  it('throws a helpful error naming each missing variable', () => {
    expect(() => loadEnv({})).toThrow(/MONGO_URI[\s\S]*JWT_SECRET/);
  });
});
