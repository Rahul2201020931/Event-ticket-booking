import { screen } from '@testing-library/react';
import App from './App';
import { renderWithProviders } from './test/utils';

describe('App routing', () => {
  it('shows the public front page to a logged-out visitor at /', () => {
    renderWithProviders(<App />, { user: null, route: '/' });

    expect(screen.getByRole('heading', { name: /the moment begins/i })).toBeInTheDocument();
  });

  it('sends a logged-out visitor to the login page when visiting /bookings', () => {
    renderWithProviders(<App />, { user: null, route: '/bookings' });

    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
  });

  it('shows the register page at /register', () => {
    renderWithProviders(<App />, { user: null, route: '/register' });

    expect(screen.getByRole('heading', { name: /create your account/i })).toBeInTheDocument();
  });
});
