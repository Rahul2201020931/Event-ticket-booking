import mongoose from 'mongoose';

/** Opens the shared Mongoose connection used by every model. */
export async function connectDatabase(uri: string): Promise<void> {
  await mongoose.connect(uri);
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
