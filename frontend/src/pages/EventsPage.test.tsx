import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { eventsApi } from '../api/events';
import { makeEvent, renderWithProviders } from '../test/utils';
import { EventsPage } from './EventsPage';

vi.mock('../api/events', () => ({ eventsApi: { list: vi.fn(), book: vi.fn() } }));
const api = vi.mocked(eventsApi);

beforeEach(() => vi.clearAllMocks());

describe('EventsPage', () => {
  it('lists upcoming events from the API', async () => {
    api.list.mockResolvedValue([
      makeEvent({ id: 'e1', name: 'Rock Night' }),
      makeEvent({ id: 'e2', name: 'Hamlet' }),
    ]);
    renderWithProviders(<EventsPage />);

    expect(await screen.findByRole('heading', { name: 'Rock Night' })).toBeInTheDocument();
    expect(screen.getByText('2 events')).toBeInTheDocument();
  });

  it('passes URL filters to the API and shows the no-match empty state', async () => {
    api.list.mockResolvedValue([]);
    renderWithProviders(<EventsPage />, { route: '/?category=sports' });

    expect(await screen.findByText('No events match these filters')).toBeInTheDocument();
    expect(api.list).toHaveBeenCalledWith({ category: 'sports' });
  });

  it('books tickets, closes the modal and refetches so seat counts update', async () => {
    api.list
      .mockResolvedValueOnce([makeEvent({ name: 'Rock Night', seatsAvailable: 40 })])
      .mockResolvedValue([makeEvent({ name: 'Rock Night', seatsAvailable: 38 })]);
    api.book.mockResolvedValue({} as never);
    renderWithProviders(<EventsPage />);

    await userEvent.click(
      await screen.findByRole('button', { name: /book tickets for rock night/i }),
    );
    await userEvent.click(screen.getByRole('button', { name: /add a ticket/i }));
    await userEvent.click(screen.getByRole('button', { name: /confirm booking/i }));

    expect(api.book).toHaveBeenCalledWith('e1', 2);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText(/38 of 100 seats left/i)).toBeInTheDocument();
  });

  it('prompts a logged-out visitor to sign in before booking and opens BookingModal after login', async () => {
    api.list.mockResolvedValue([makeEvent({ id: 'e1', name: 'Rock Night', seatsAvailable: 40 })]);
    const { auth } = renderWithProviders(<EventsPage />, { user: null });
    vi.mocked(auth.login).mockResolvedValue();

    await userEvent.click(
      await screen.findByRole('button', { name: /book tickets for rock night/i }),
    );

    const dialog = screen.getByRole('dialog', { name: /sign in to book/i });
    expect(dialog).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /confirm booking/i })).not.toBeInTheDocument();

    await userEvent.type(within(dialog).getByLabelText(/email/i), 'asha@example.com');
    await userEvent.type(within(dialog).getByLabelText(/password/i), 'supersecret');
    await userEvent.click(within(dialog).getByRole('button', { name: /log in & continue/i }));

    expect(auth.login).toHaveBeenCalledWith('asha@example.com', 'supersecret');
    expect(await screen.findByRole('dialog', { name: /book tickets/i })).toBeInTheDocument();
  });
});
