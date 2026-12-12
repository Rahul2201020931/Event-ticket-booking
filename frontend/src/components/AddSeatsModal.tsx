import { useState, type FormEvent } from 'react';
import type { EventItem } from '../api/types';
import { addSeatsFormSchema, fieldErrors } from '../lib/validation';
import { TextField } from './FormField';
import { Modal } from './Modal';
import { Button } from './ui';

interface AddSeatsModalProps {
  event: EventItem;
  isSubmitting: boolean;
  onSubmit: (seats: number) => void;
  onClose: () => void;
}

export function AddSeatsModal({ event, isSubmitting, onSubmit, onClose }: AddSeatsModalProps) {
  const [seats, setSeats] = useState('');
  const [error, setError] = useState<string>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = addSeatsFormSchema.safeParse({ seats });
    if (!parsed.success) return setError(fieldErrors<'seats'>(parsed.error).seats);
    setError(undefined);
    onSubmit(parsed.data.seats);
  };

  return (
    <Modal
      title="Add seats"
      description={`${event.name}: ${event.seatsAvailable} of ${event.totalSeats} left now.`}
      onClose={onClose}
    >
      <form onSubmit={submit} noValidate className="space-y-6">
        <TextField
          label="Seats to add"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          value={seats}
          error={error}
          onChange={(e) => setSeats(e.target.value)}
          data-autofocus
        />
        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" isLoading={isSubmitting}>
            Add seats
          </Button>
        </div>
      </form>
    </Modal>
  );
}
