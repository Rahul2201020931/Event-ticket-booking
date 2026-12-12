/**
 * Seeds the database configured by MONGO_URI with the admin user and sample events.
 * Usage: npm run seed   (reads SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD from .env)
 */
import { connectDb, disconnectDb } from '../src/config/db';
import { env } from '../src/config/env';
import { seedDatabase } from '../src/seed/seedDatabase';

async function main(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!email || !password) {
    throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in backend/.env');
  }

  await connectDb(env.MONGO_URI);
  try {
    const result = await seedDatabase({ admin: { email, password } });
    console.log(`Admin ready: ${result.adminEmail}`);
    console.log(
      `Events: ${result.eventsCreated} created, ${result.eventsTotal - result.eventsCreated} already existed`,
    );
  } finally {
    await disconnectDb();
  }
}

main().catch((err: unknown) => {
  console.error('Seeding failed:', err instanceof Error ? err.message : err);
  process.exit(1);
});
