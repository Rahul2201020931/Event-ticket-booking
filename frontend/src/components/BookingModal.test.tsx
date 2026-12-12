import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeEvent, renderWithProviders } from '../test/utils';
import { BookingModal } from './BookingModal';

const setup = (seatsAvailable = 3, ticketPrice = 12.5) => {
  const onConfirm = vi.fn();
  const onClose = vi.fn();
  renderWithProviders(
    <BookingModal
      event={makeEvent({ seatsAvailable, ticketPrice })}
      onClose={onClose}
      onConfirm={onConfirm}
      isSubmitting={false}
    />,
  );
  return { onConfirm, onClose };
};

const count = () => screen.getByRole('spinbutton', { name: /tickets/i });
const plus = () => screen.getByRole('button', { name: /add a ticket/i });
const minus = () => screen.getByRole('button', { name: /remove a ticket/i });

describe('BookingModal', () => {
  it('starts at 1 ticket with the matching total', () => {
    setup();

    expect(count()).toHaveValue(1);
    expect(minus()).toBeDisabled();
    expect(screen.getByTestId('total-price')).toHaveTextContent('$12.50');
  });

  it('updates the total live as the count changes', async () => {
    setup();

    await userEvent.click(plus());

    expect(count()).toHaveValue(2);
    expect(screen.getByTestId('total-price')).toHaveTextContent('$25.00');
  });

  it('never goes above the seats available', async () => {
    setup(3);

    await userEvent.click(plus());
    await userEvent.click(plus());
    expect(count()).toHaveValue(3);
    expect(plus()).toBeDisabled();

    await userEvent.clear(count());
    await userEvent.type(count(), '9');
    await userEvent.tab();
    expect(count()).toHaveValue(3);
  });

  it('never goes below 1', async () => {
    setup();

    await userEvent.clear(count());
    await userEvent.type(count(), '0');
    await userEvent.tab();

    expect(count()).toHaveValue(1);
  });

  it('confirms with the chosen ticket count', async () => {
    const { onConfirm } = setup();

    await userEvent.click(plus());
    await userEvent.click(screen.getByRole('button', { name: /confirm/i }));

    expect(onConfirm).toHaveBeenCalledWith(2);
  });

  it('closes on Escape', async () => {
    const { onClose } = setup();

    await userEvent.keyboard('{Escape}');

    expect(onClose).toHaveBeenCalled();
  });
});
