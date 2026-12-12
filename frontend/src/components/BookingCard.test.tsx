import { screen } from '@testing-library/react';
import type { Booking } from '../api/types';
import { daysFromNow, makeEvent, renderWithProviders } from '../test/utils';
import { BookingCard } from './BookingCard';

const makeBooking = (overrides: Partial<Booking> = {}): Booking => ({
  id: 'b1',
  user: 'u1',
  event: makeEvent(),
  tickets: 2,
  unitPrice: 25,
  totalPrice: 50,
  status: 'confirmed',
  bookedAt: daysFromNow(-1),
  ...overrides,
});

const cancelButton = () => screen.queryByRole('button', { name: /cancel booking/i });

describe('BookingCard', () => {
  it('shows the booking details and a status badge', () => {
    renderWithProviders(<BookingCard booking={makeBooking()} onCancel={vi.fn()} />);

    expect(screen.getByText('Midnight Echoes Live')).toBeInTheDocument();
    expect(screen.getByText(/2 tickets/i)).toBeInTheDocument();
    expect(screen.getByText('$50.00')).toBeInTheDocument();
    expect(screen.getByText(/confirmed/i)).toBeInTheDocument();
  });

  it('shows Cancel for a confirmed booking of an upcoming event', () => {
    renderWithProviders(<BookingCard booking={makeBooking()} onCancel={vi.fn()} />);

    expect(cancelButton()).toBeInTheDocument();
  });

  it('hides Cancel for a cancelled booking', () => {
    renderWithProviders(
      <BookingCard booking={makeBooking({ status: 'cancelled' })} onCancel={vi.fn()} />,
    );

    expect(cancelButton()).not.toBeInTheDocument();
    expect(screen.getByText(/cancelled/i)).toBeInTheDocument();
  });

  it('hides Cancel when the event has started', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({ event: makeEvent({ dateTime: daysFromNow(-1) }) })}
        onCancel={vi.fn()}
      />,
    );

    expect(cancelButton()).not.toBeInTheDocument();
  });

  it('handles a booking whose event was deleted', () => {
    renderWithProviders(
      <BookingCard
        booking={makeBooking({ event: null, status: 'cancelled' })}
        onCancel={vi.fn()}
      />,
    );

    expect(screen.getByText(/event no longer available/i)).toBeInTheDocument();
    expect(cancelButton()).not.toBeInTheDocument();
  });
});
