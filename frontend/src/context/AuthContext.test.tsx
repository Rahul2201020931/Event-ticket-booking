import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { authApi } from '../api/auth';
import { setUnauthorizedHandler } from '../api/client';
import { loadSession, saveSession } from '../lib/session';
import { testUser } from '../test/utils';
import { AuthProvider } from './AuthContext';
import { useAuth } from './useAuth';

vi.mock('../api/auth', () => ({ authApi: { login: vi.fn(), register: vi.fn() } }));
vi.mock('../api/client', async (original) => ({
  ...(await original<typeof import('../api/client')>()),
  setUnauthorizedHandler: vi.fn(),
}));

function Probe() {
  const { user, login, logout } = useAuth();
  return (
    <>
      <p>user: {user?.name ?? 'none'}</p>
      <button onClick={() => login('asha@example.com', 'supersecret')}>login</button>
      <button onClick={logout}>logout</button>
    </>
  );
}

const renderAuth = () =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={['/']}>
        <AuthProvider>
          <Routes>
            <Route path="/" element={<Probe />} />
            <Route path="/login" element={<p>login page</p>} />
          </Routes>
        </AuthProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
});

describe('AuthProvider', () => {
  it('logs in and persists the session to localStorage', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ token: 't1', user: testUser });
    renderAuth();

    await userEvent.click(screen.getByRole('button', { name: 'login' }));

    expect(await screen.findByText('user: Asha Rao')).toBeInTheDocument();
    expect(loadSession()).toEqual({ token: 't1', user: testUser });
  });

  it('restores the session on reload and clears it on logout', async () => {
    saveSession({ token: 't1', user: testUser });
    renderAuth();

    expect(screen.getByText('user: Asha Rao')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'logout' }));

    expect(screen.getByText('user: none')).toBeInTheDocument();
    expect(loadSession()).toBeNull();
  });

  it('on a 401 from the API: clears the session and redirects to /login', () => {
    saveSession({ token: 'expired', user: testUser });
    renderAuth();
    const onUnauthorized = vi.mocked(setUnauthorizedHandler).mock.calls.at(-1)![0]!;

    act(() => onUnauthorized());

    expect(screen.getByText('login page')).toBeInTheDocument();
    expect(loadSession()).toBeNull();
  });
});
