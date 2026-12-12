import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { cx } from '../lib/cx';
import { ThemeToggle } from './ThemeToggle';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  cx(
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive ? 'bg-ink-900 text-ink-50' : 'text-ink-700 hover:bg-ink-100',
  );

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!user) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-surface/85 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-7xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-6 lg:px-8"
      >
        <Link to="/" className="mr-2 flex items-center gap-2 font-display text-xl font-bold">
          <span
            aria-hidden="true"
            className="grid size-8 place-items-center rounded-lg bg-ember-600 text-white"
          >
            ✦
          </span>
          Encore
        </Link>
        <div className="order-3 flex w-full gap-1 sm:order-none sm:w-auto">
          <NavLink to="/" end className={navLinkClass}>
            Events
          </NavLink>
          <NavLink to="/bookings" className={navLinkClass}>
            My Bookings
          </NavLink>
          {user.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </div>
        <div className="ml-auto flex items-center gap-3">
          <ThemeToggle />
          <span className="hidden text-sm text-ink-500 sm:inline">Signed in as</span>
          <span className="max-w-[10rem] truncate text-sm font-semibold text-ink-900">
            {user.name}
          </span>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login', { replace: true });
            }}
            className="rounded-lg px-3 py-2 text-sm font-medium text-ink-700 ring-1 ring-ink-200 hover:bg-ink-50"
          >
            Log out
          </button>
        </div>
      </nav>
    </header>
  );
}
