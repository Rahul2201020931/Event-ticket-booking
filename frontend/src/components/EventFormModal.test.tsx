import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { makeEvent, renderWithProviders } from '../test/utils';
import { EventFormModal } from './EventFormModal';

const futureLocal = () => {
  const d = new Date(Date.now() + 7 * 864e5);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T19:30`;
};

async function fillValid() {
  await userEvent.type(screen.getByLabelText(/event code/i), 'con-2027-050');
  await userEvent.selectOptions(screen.getByLabelText(/category/i), 'concert');
  await userEvent.type(screen.getByLabelText(/^name/i), 'Night Owls');
  await userEvent.type(screen.getByLabelText(/venue/i), 'Dock Hall');
  await userEvent.type(screen.getByLabelText(/date and time/i), futureLocal());
  await userEvent.type(screen.getByLabelText(/ticket price/i), '12.5');
  await userEvent.type(screen.getByLabelText(/seats available/i), '80');
}

describe('EventFormModal (mirrors API validation)', () => {
  it('reports every missing field and does not submit', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <EventFormModal isSubmitting={false} onSubmit={onSubmit} onClose={vi.fn()} />,
    );

    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    for (const message of [
      'Name is required',
      'Venue is required',
      'Pick a category',
      'Date and time are required',
    ]) {
      expect(screen.getByText(message)).toBeInTheDocument();
    }
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ['ticket price', '10.005', 'Price must be ≥ 0 with up to 2 decimals'],
    ['seats available', '2.5', 'Seats available must be a whole number'],
  ])('rejects an invalid %s', async (label, value, message) => {
    renderWithProviders(
      <EventFormModal isSubmitting={false} onSubmit={vi.fn()} onClose={vi.fn()} />,
    );
    await fillValid();
    const input = screen.getByLabelText(new RegExp(label, 'i'));
    await userEvent.clear(input);
    await userEvent.type(input, value);

    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(screen.getByText(message)).toBeInTheDocument();
  });

  it('rejects a capacity below the seats available', async () => {
    renderWithProviders(
      <EventFormModal isSubmitting={false} onSubmit={vi.fn()} onClose={vi.fn()} />,
    );
    await fillValid();
    await userEvent.type(screen.getByLabelText(/capacity/i), '50');

    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(screen.getByText('Capacity cannot be less than seats available')).toBeInTheDocument();
  });

  it('submits the API payload: upper-cased code, numbers, ISO date', async () => {
    const onSubmit = vi.fn();
    renderWithProviders(
      <EventFormModal isSubmitting={false} onSubmit={onSubmit} onClose={vi.fn()} />,
    );
    await fillValid();

    await userEvent.click(screen.getByRole('button', { name: /create event/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      eventCode: 'CON-2027-050',
      name: 'Night Owls',
      venue: 'Dock Hall',
      category: 'concert',
      dateTime: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:00\.000Z$/),
      ticketPrice: 12.5,
      seatsAvailable: 80,
      totalSeats: undefined,
    });
  });

  it('pre-fills the form when editing', () => {
    renderWithProviders(
      <EventFormModal
        event={makeEvent()}
        isSubmitting={false}
        onSubmit={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByLabelText(/event code/i)).toHaveValue('CON-2027-001');
    expect(screen.getByLabelText(/capacity/i)).toHaveValue(100);
    expect(screen.getByRole('button', { name: /save changes/i })).toBeInTheDocument();
  });
});
