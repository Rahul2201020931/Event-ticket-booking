import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';
import { toJSONOptions } from './toJSON';

export const BOOKING_STATUSES = ['confirmed', 'cancelled'] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

const bookingSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: Schema.Types.ObjectId, ref: 'Event', required: true },
    tickets: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: 'tickets must be an integer' },
    },
    // Price snapshot taken at booking time: later event price changes never affect it.
    unitPrice: { type: Number, required: true, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    status: { type: String, enum: BOOKING_STATUSES, default: 'confirmed' },
    bookedAt: { type: Date, default: Date.now },
    cancelledAt: { type: Date },
  },
  { timestamps: true, toJSON: toJSONOptions },
);

bookingSchema.index({ user: 1 });
// Lets "does this event have confirmed bookings?" (delete check) use an index.
bookingSchema.index({ event: 1, status: 1 });

export type BookingAttrs = InferSchemaType<typeof bookingSchema>;
export type BookingDocument = HydratedDocument<BookingAttrs>;

export const Booking = model('Booking', bookingSchema);
