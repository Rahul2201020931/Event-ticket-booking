import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { EventItem, User } from '../api/types';
import { AuthContext, type AuthContextValue } from '../context/authContextObject';

export const testUser: User = {
  id: 'u1',
  name: 'Asha Rao',
  email: 'asha@example.com',
  role: 'user',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

export const testAdmin: User = { ...testUser, id: 'a1', name: 'Admin', role: 'admin' };

const DAY_MS = 24 * 60 * 60 * 1000;
export const daysFromNow = (days: number) => new Date(Date.now() + days * DAY_MS).toISOString();

export function makeEvent(overrides: Partial<EventItem> = {}): EventItem {
  return {
    id: 'e1',
    eventCode: 'CON-2027-001',
    name: 'Midnight Echoes Live',
    venue: 'Riverside Arena',
    category: 'concert',
    dateTime: daysFromNow(10),
    ticketPrice: 25,
    seatsAvailable: 40,
    totalSeats: 100,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

interface Options {
  user?: User | null;
  route?: string;
  /** Extra routes rendered next to the UI, e.g. to assert a redirect landed. */
  extraRoutes?: ReactElement;
}

/** Renders with router, React Query and a fixed auth state (no network, no localStorage). */
export function renderWithProviders(ui: ReactElement, options: Options = {}) {
  const { user = testUser, route = '/', extraRoutes } = options;
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const auth: AuthContextValue = {
    user,
    isAuthenticated: Boolean(user),
    login: vi.fn(),
    register: vi.fn(),
    logout: vi.fn(),
  };

  const view = render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={[route]}>
          {extraRoutes ? (
            <Routes>
              <Route path="*" element={ui} />
              {extraRoutes}
            </Routes>
          ) : (
            ui
          )}
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>,
  );
  return { ...view, auth };
}
