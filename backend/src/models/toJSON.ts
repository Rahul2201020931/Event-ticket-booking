import type { ToObjectOptions } from 'mongoose';

/**
 * Shared JSON shape for every model: expose `id` instead of `_id`,
 * and never leak `__v` or `password` (even if it was selected).
 */
export const toJSONOptions: ToObjectOptions = {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret: Record<string, unknown>) => {
    delete ret._id;
    delete ret.password;
    return ret;
  },
};
