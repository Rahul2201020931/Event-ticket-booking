import { model, Schema, type HydratedDocument, type InferSchemaType } from 'mongoose';
import { toJSONOptions } from './toJSON';

export const EVENT_CATEGORIES = ['concert', 'conference', 'sports', 'theatre'] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

const eventSchema = new Schema(
  {
    eventCode: { type: String, required: true, unique: true, trim: true, uppercase: true },
    name: { type: String, required: true, trim: true },
    venue: { type: String, required: true, trim: true },
    category: { type: String, enum: EVENT_CATEGORIES, required: true },
    dateTime: { type: Date, required: true },
    ticketPrice: { type: Number, required: true, min: 0 },
    seatsAvailable: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'seatsAvailable must be an integer' },
    },
    // Capacity, so the UI can show "seats left" as a percentage. Not in the original spec
    // (see README). Bookings never change it; add-seats raises it with seatsAvailable.
    totalSeats: {
      type: Number,
      required: true,
      min: 0,
      validate: { validator: Number.isInteger, message: 'totalSeats must be an integer' },
    },
  },
  { timestamps: true, toJSON: toJSONOptions },
);

// Support the upcoming-events listing and the search filters.
eventSchema.index({ dateTime: 1 });
eventSchema.index({ category: 1 });
eventSchema.index({ ticketPrice: 1 });

export type EventAttrs = InferSchemaType<typeof eventSchema>;
export type EventDocument = HydratedDocument<EventAttrs>;

export const Event = model('Event', eventSchema);
