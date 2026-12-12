import { app } from './app';
import { connectDb } from './config/db';
import { env } from './config/env';

async function start(): Promise<void> {
  await connectDb(env.MONGO_URI);
  app.listen(env.PORT, () => {
    console.log(`API listening on http://localhost:${env.PORT}`);
  });
}

start().catch((err: unknown) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
