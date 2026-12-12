import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { renderWithProviders } from '../test/utils';
import { LoginPage } from './LoginPage';

const apiError = (status: number, message: string) =>
  new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
    status,
    statusText: '',
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { error: { code: 'INVALID_CREDENTIALS', message } },
  });

describe('LoginPage', () => {
  it("shows the server's error message when login fails", async () => {
    const { auth } = renderWithProviders(<LoginPage />, { user: null });
    vi.mocked(auth.login).mockRejectedValue(apiError(401, 'Invalid email or password'));

    await userEvent.type(screen.getByLabelText(/email/i), 'asha@example.com');
    await userEvent.type(screen.getByLabelText(/password/i), 'wrong-password');
    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password');
  });

  it('validates before calling the API', async () => {
    const { auth } = renderWithProviders(<LoginPage />, { user: null });

    await userEvent.click(screen.getByRole('button', { name: /log in/i }));

    expect(screen.getByText('Email is required')).toBeInTheDocument();
    expect(auth.login).not.toHaveBeenCalled();
  });
});
