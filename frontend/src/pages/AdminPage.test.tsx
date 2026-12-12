import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { eventsApi } from '../api/events';
import { makeEvent, renderWithProviders, testAdmin } from '../test/utils';
import { AdminPage } from './AdminPage';

vi.mock('../api/events', () => ({
  eventsApi: {
    list: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    remove: vi.fn(),
    addSeats: vi.fn(),
  },
}));
const api = vi.mocked(eventsApi);

beforeEach(() => {
  vi.clearAllMocks();
  api.list.mockResolvedValue([makeEvent({ id: 'e1', name: 'Rock Night' })]);
});

const renderAdmin = () => renderWithProviders(<AdminPage />, { user: testAdmin });

describe('AdminPage', () => {
  it('lists events with Edit, Add seats and Delete actions', async () => {
    renderAdmin();

    expect(await screen.findAllByText('Rock Night')).not.toHaveLength(0);
    for (const name of [/edit rock night/i, /add seats to rock night/i, /delete rock night/i]) {
      expect(screen.getAllByRole('button', { name })).not.toHaveLength(0);
    }
  });

  it('adds seats through a validated form', async () => {
    api.addSeats.mockResolvedValue(makeEvent({ name: 'Rock Night', seatsAvailable: 50 }));
    renderAdmin();

    await userEvent.click(
      (await screen.findAllByRole('button', { name: /add seats to rock night/i }))[0],
    );
    const dialog = screen.getByRole('dialog', { name: /add seats/i });
    await userEvent.type(within(dialog).getByLabelText(/seats to add/i), '0');
    await userEvent.click(within(dialog).getByRole('button', { name: /^add seats$/i }));
    expect(within(dialog).getByText('Seats must be at least 1')).toBeInTheDocument();
    expect(api.addSeats).not.toHaveBeenCalled();

    await userEvent.clear(within(dialog).getByLabelText(/seats to add/i));
    await userEvent.type(within(dialog).getByLabelText(/seats to add/i), '10');
    await userEvent.click(within(dialog).getByRole('button', { name: /^add seats$/i }));

    expect(api.addSeats).toHaveBeenCalledWith('e1', 10);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('deletes only after confirmation', async () => {
    api.remove.mockResolvedValue(undefined);
    renderAdmin();

    await userEvent.click(
      (await screen.findAllByRole('button', { name: /delete rock night/i }))[0],
    );
    expect(api.remove).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: /^delete event$/i }));

    expect(api.remove).toHaveBeenCalledWith('e1');
  });

  it('keeps the dialog open when the API rejects (e.g. event has bookings)', async () => {
    api.remove.mockRejectedValue(new Error('409'));
    renderAdmin();

    await userEvent.click(
      (await screen.findAllByRole('button', { name: /delete rock night/i }))[0],
    );
    await userEvent.click(screen.getByRole('button', { name: /^delete event$/i }));

    await waitFor(() => expect(api.remove).toHaveBeenCalled());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
