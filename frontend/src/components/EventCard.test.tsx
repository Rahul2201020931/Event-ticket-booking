import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { daysFromNow, makeEvent, renderWithProviders } from '../test/utils';
import { EventCard } from './EventCard';

describe('EventCard', () => {
  it('shows the event details and an enabled Book button', async () => {
    const onBook = vi.fn();
    renderWithProviders(<EventCard event={makeEvent()} onBook={onBook} />);

    expect(screen.getByRole('heading', { name: 'Midnight Echoes Live' })).toBeInTheDocument();
    expect(screen.getByText('Riverside Arena')).toBeInTheDocument();
    expect(screen.getByText(/concert/i)).toBeInTheDocument();
    expect(screen.getByText(/40 of 100 seats left/i)).toBeInTheDocument();

    const book = screen.getByRole('button', { name: /^book/i });
    expect(book).toBeEnabled();
    await userEvent.click(book);
    expect(onBook).toHaveBeenCalledWith(expect.objectContaining({ id: 'e1' }));
  });

  it('disables the button and labels it "Sold out" when no seats are left', () => {
    renderWithProviders(<EventCard event={makeEvent({ seatsAvailable: 0 })} onBook={vi.fn()} />);

    expect(screen.getByRole('button', { name: /sold out/i })).toBeDisabled();
  });

  it('disables the button and labels it "Event started" when the date has passed', () => {
    renderWithProviders(
      <EventCard event={makeEvent({ dateTime: daysFromNow(-1) })} onBook={vi.fn()} />,
    );

    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled();
  });

  it('prefers "Event started" over "Sold out" for a past, sold-out event', () => {
    renderWithProviders(
      <EventCard
        event={makeEvent({ dateTime: daysFromNow(-1), seatsAvailable: 0 })}
        onBook={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: /event started/i })).toBeDisabled();
  });
});
