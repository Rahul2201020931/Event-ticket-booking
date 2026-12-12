import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../test/utils';
import { RegisterPage } from './RegisterPage';

const field = (name: RegExp) => screen.getByLabelText(name);
const submit = () => userEvent.click(screen.getByRole('button', { name: /create account/i }));

describe('RegisterPage', () => {
  it('shows inline errors for every invalid field and does not submit', async () => {
    const { auth } = renderWithProviders(<RegisterPage />, { user: null });

    await userEvent.type(field(/^email/i), 'not-an-email');
    await userEvent.type(field(/^password/i), 'short');
    await submit();

    expect(screen.getByText('Name is required')).toBeInTheDocument();
    expect(screen.getByText('Enter a valid email')).toBeInTheDocument();
    expect(screen.getByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(field(/^email/i)).toHaveAttribute('aria-invalid', 'true');
    expect(auth.register).not.toHaveBeenCalled();
  });

  it('shows a field error when the user leaves it, not before', async () => {
    renderWithProviders(<RegisterPage />, { user: null });

    await userEvent.type(field(/^password/i), 'supersecret');
    await userEvent.type(field(/confirm password/i), 'different');
    expect(screen.queryByText('Passwords do not match')).not.toBeInTheDocument();

    await userEvent.tab();
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
  });

  it('registers with trimmed values when the form is valid', async () => {
    const { auth } = renderWithProviders(<RegisterPage />, { user: null });

    await userEvent.type(field(/full name/i), '  Asha Rao ');
    await userEvent.type(field(/^email/i), 'asha@example.com');
    await userEvent.type(field(/^password/i), 'supersecret');
    await userEvent.type(field(/confirm password/i), 'supersecret');
    await submit();

    expect(auth.register).toHaveBeenCalledWith('Asha Rao', 'asha@example.com', 'supersecret');
  });
});
