import { useState, type FormEvent } from 'react';
import { CATEGORIES, type EventInput, type EventItem } from '../api/types';
import { CATEGORY_STYLES } from '../lib/categories';
import { eventFormSchema, fieldErrors, type FieldErrors } from '../lib/validation';
import { SelectField, TextField } from './FormField';
import { Modal } from './Modal';
import { Button } from './ui';

type Field =
  | 'eventCode'
  | 'name'
  | 'venue'
  | 'category'
  | 'dateTime'
  | 'ticketPrice'
  | 'seatsAvailable'
  | 'totalSeats';
type FormValues = Record<Field, string>;

/** ISO → value for <input type="datetime-local"> in the admin's local time. */
function toLocalInput(iso: string): string {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const toValues = (event?: EventItem): FormValues => ({
  eventCode: event?.eventCode ?? '',
  name: event?.name ?? '',
  venue: event?.venue ?? '',
  category: event?.category ?? '',
  dateTime: event ? toLocalInput(event.dateTime) : '',
  ticketPrice: event ? String(event.ticketPrice) : '',
  seatsAvailable: event ? String(event.seatsAvailable) : '',
  totalSeats: event ? String(event.totalSeats) : '',
});

interface EventFormModalProps {
  event?: EventItem;
  isSubmitting: boolean;
  onSubmit: (input: EventInput) => void;
  onClose: () => void;
}

export function EventFormModal({ event, isSubmitting, onSubmit, onClose }: EventFormModalProps) {
  const [values, setValues] = useState<FormValues>(() => toValues(event));
  const [errors, setErrors] = useState<FieldErrors<Field>>({});
  const set = (field: Field) => (e: { target: { value: string } }) =>
    setValues((v) => ({ ...v, [field]: e.target.value }));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = eventFormSchema.safeParse(values);
    if (!parsed.success) return setErrors(fieldErrors(parsed.error));
    setErrors({});
    onSubmit(parsed.data);
  };

  return (
    <Modal title={event ? 'Edit event' : 'New event'} onClose={onClose}>
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Event code"
          value={values.eventCode}
          error={errors.eventCode}
          onChange={set('eventCode')}
          placeholder="CON-2027-001"
          data-autofocus
        />
        <SelectField
          label="Category"
          value={values.category}
          error={errors.category}
          onChange={set('category')}
        >
          <option value="">Choose…</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_STYLES[c].label}
            </option>
          ))}
        </SelectField>
        <div className="sm:col-span-2">
          <TextField label="Name" value={values.name} error={errors.name} onChange={set('name')} />
        </div>
        <div className="sm:col-span-2">
          <TextField
            label="Venue"
            value={values.venue}
            error={errors.venue}
            onChange={set('venue')}
          />
        </div>
        <div className="sm:col-span-2">
          <TextField
            label="Date and time"
            type="datetime-local"
            value={values.dateTime}
            error={errors.dateTime}
            onChange={set('dateTime')}
          />
        </div>
        <TextField
          label="Ticket price ($)"
          type="number"
          min={0}
          step="0.01"
          inputMode="decimal"
          value={values.ticketPrice}
          error={errors.ticketPrice}
          onChange={set('ticketPrice')}
        />
        <TextField
          label="Seats available"
          type="number"
          min={0}
          step={1}
          inputMode="numeric"
          value={values.seatsAvailable}
          error={errors.seatsAvailable}
          onChange={set('seatsAvailable')}
        />
        <div className="sm:col-span-2">
          <TextField
            label="Capacity (total seats)"
            type="number"
            min={0}
            step={1}
            inputMode="numeric"
            value={values.totalSeats}
            error={errors.totalSeats}
            onChange={set('totalSeats')}
            hint={event ? undefined : 'Optional. Defaults to seats available.'}
          />
        </div>
        <div className="mt-2 flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            {event ? 'Save changes' : 'Create event'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
