import { createApp } from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './db/connect.js';

async function main() {
  await connectDatabase(env.mongoUri);
  createApp().listen(env.port, () => {
    console.log(`API listening on http://localhost:${env.port}`);
  });
}

main().catch((err) => {
  console.error('Failed to start the API', err);
  process.exit(1);
});
