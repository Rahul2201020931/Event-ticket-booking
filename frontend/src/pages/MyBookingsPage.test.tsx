import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { bookingsApi } from '../api/bookings';
import type { Booking } from '../api/types';
import { daysFromNow, makeEvent, renderWithProviders } from '../test/utils';
import { MyBookingsPage } from './MyBookingsPage';

vi.mock('../api/bookings', () => ({ bookingsApi: { mine: vi.fn(), cancel: vi.fn() } }));
const api = vi.mocked(bookingsApi);

const booking: Booking = {
  id: 'b1',
  user: 'u1',
  event: makeEvent({ name: 'Rock Night' }),
  tickets: 2,
  unitPrice: 25,
  totalPrice: 50,
  status: 'confirmed',
  bookedAt: daysFromNow(-1),
};

describe('MyBookingsPage', () => {
  it('shows an empty state when there are no bookings', async () => {
    api.mine.mockResolvedValue([]);
    renderWithProviders(<MyBookingsPage />);

    expect(await screen.findByText('No bookings yet')).toBeInTheDocument();
  });

  it('asks for confirmation before cancelling, then cancels and refreshes', async () => {
    api.mine
      .mockResolvedValueOnce([booking])
      .mockResolvedValue([{ ...booking, status: 'cancelled', cancelledAt: daysFromNow(0) }]);
    api.cancel.mockResolvedValue({ ...booking, status: 'cancelled' });
    renderWithProviders(<MyBookingsPage />);

    await userEvent.click(
      await screen.findByRole('button', { name: /cancel booking for rock night/i }),
    );
    expect(screen.getByRole('dialog', { name: /cancel this booking/i })).toBeInTheDocument();
    expect(api.cancel).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: /yes, cancel booking/i }));

    expect(api.cancel).toHaveBeenCalledWith('b1');
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: /cancel booking for/i })).not.toBeInTheDocument(),
    );
    expect(screen.getByText('cancelled')).toBeInTheDocument();
  });
});
