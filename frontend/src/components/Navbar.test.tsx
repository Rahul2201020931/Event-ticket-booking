import { screen } from '@testing-library/react';
import { Route } from 'react-router-dom';
import { AdminRoute } from '../routes/AdminRoute';
import { ProtectedRoute } from '../routes/ProtectedRoute';
import { renderWithProviders, testAdmin, testUser } from '../test/utils';
import { Navbar } from './Navbar';

describe('Navbar', () => {
  it('shows Events, My Bookings, the user name and Logout, but no Admin link for a user', () => {
    renderWithProviders(<Navbar />, { user: testUser });

    expect(screen.getByRole('link', { name: /events/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /my bookings/i })).toBeInTheDocument();
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log ?out/i })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /admin/i })).not.toBeInTheDocument();
  });

  it('shows the Admin link for an admin', () => {
    renderWithProviders(<Navbar />, { user: testAdmin });

    expect(screen.getByRole('link', { name: /admin/i })).toBeInTheDocument();
  });

  it.each([
    ['the home page, logged out', '/', null],
    ['the home page, logged in', '/', testUser],
    ['another page', '/bookings', testUser],
  ] as const)('shows the dark/light mode toggle on %s', (_label, route, user) => {
    renderWithProviders(<Navbar />, { user, route });

    expect(
      screen.getByRole('button', { name: /switch to (dark|light) mode/i }),
    ).toBeInTheDocument();
  });

  it('shows Log in and Start Booking links when logged out', () => {
    renderWithProviders(<Navbar />, { user: null });

    expect(screen.getByRole('link', { name: /log in/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /start booking/i })).toBeInTheDocument();
  });
});

describe('AdminRoute', () => {
  const adminArea = (
    <Route element={<AdminRoute />}>
      <Route path="/admin" element={<p>Admin area</p>} />
    </Route>
  );

  it('redirects a normal user to /', () => {
    renderWithProviders(<p>Home page</p>, {
      user: testUser,
      route: '/admin',
      extraRoutes: adminArea,
    });

    expect(screen.queryByText('Admin area')).not.toBeInTheDocument();
    expect(screen.getByText('Home page')).toBeInTheDocument();
  });

  it('lets an admin in', () => {
    renderWithProviders(<p>Home page</p>, {
      user: testAdmin,
      route: '/admin',
      extraRoutes: adminArea,
    });

    expect(screen.getByText('Admin area')).toBeInTheDocument();
  });
});

describe('ProtectedRoute', () => {
  it('redirects a logged-out visitor to /login', () => {
    renderWithProviders(<p>Home page</p>, {
      user: null,
      route: '/bookings',
      extraRoutes: (
        <>
          <Route element={<ProtectedRoute />}>
            <Route path="/bookings" element={<p>My bookings</p>} />
          </Route>
          <Route path="/login" element={<p>Login page</p>} />
        </>
      ),
    });

    expect(screen.getByText('Login page')).toBeInTheDocument();
    expect(screen.queryByText('My bookings')).not.toBeInTheDocument();
  });
});
