import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import { cx } from '../lib/cx';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const isHome = location.pathname === '/';
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const overHero = isHome && !scrolled;

  const pillSurface = overHero
    ? 'border-white/25 bg-black/25 text-white backdrop-blur-md'
    : 'border-[#b6a38c]/35 bg-[#e8dfd4]/85 text-[#3e3e3e] backdrop-blur-md dark:border-ink-200 dark:bg-surface/90 dark:text-ink-900';

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    cx(
      'rounded-xl px-4 py-2 text-sm font-medium tracking-wide transition-colors',
      overHero
        ? isActive
          ? 'bg-white/25 text-white'
          : 'text-white/90 hover:bg-white/15 hover:text-white'
        : isActive
          ? 'bg-[#3e3e3e] text-white dark:bg-ink-900 dark:text-ink-50'
          : 'text-[#3e3e3e] hover:bg-white/60 dark:text-ink-700 dark:hover:bg-ink-100',
    );

  return (
    <header
      className={cx(
        'z-40 w-full transition-all duration-500',
        isHome ? 'fixed left-0 top-0 pt-5' : 'sticky top-0 py-4',
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-8"
      >
        <Link
          to="/"
          data-brand-logo
          className={cx(
            'flex items-center gap-2.5 font-editorial text-2xl font-semibold tracking-wide transition-colors sm:text-3xl',
            overHero ? 'text-white' : 'text-[#3e3e3e] dark:text-ink-900',
          )}
        >
          <span
            aria-hidden="true"
            className={cx(
              'grid size-9 place-items-center rounded-full border text-sm transition-colors',
              overHero
                ? 'border-white/40 bg-white/15 text-white'
                : 'border-[#b6a38c]/50 bg-[#f5f0e8] text-[#3e3e3e]',
            )}
          >
            ✦
          </span>
          <span>Encore</span>
        </Link>

        {/* Center floating glass pill nav */}
        <div
          className={cx(
            'hidden items-center gap-1 rounded-2xl border p-1.5 shadow-sm transition-all duration-500 lg:flex',
            pillSurface,
          )}
        >
          <NavLink to="/" end className={navLinkClass}>
            Events
          </NavLink>
          <a
            href="/#experiences"
            className={cx(
              'rounded-xl px-4 py-2 text-sm font-medium tracking-wide transition-colors',
              overHero
                ? 'text-white/90 hover:bg-white/15 hover:text-white'
                : 'text-[#3e3e3e] hover:bg-white/60 dark:text-ink-700 dark:hover:bg-ink-100',
            )}
          >
            Experiences
          </a>
          <NavLink to="/bookings" className={navLinkClass}>
            My Bookings
          </NavLink>
          {user?.role === 'admin' && (
            <NavLink to="/admin" className={navLinkClass}>
              Admin
            </NavLink>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2.5">
          <ThemeToggle onDark={overHero} />

          {user ? (
            <div className="hidden items-center gap-2.5 sm:flex">
              <span
                className={cx(
                  'rounded-xl border px-3.5 py-2 text-sm font-medium',
                  pillSurface,
                )}
              >
                <span className="max-w-[10rem] truncate font-semibold">{user.name}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/login', { replace: true });
                }}
                className="cta-pill text-sm font-medium"
              >
                <span>Log out</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2.5 sm:flex">
              <Link
                to="/login"
                className={cx(
                  'rounded-xl border px-4 py-2.5 text-sm font-medium transition-colors',
                  pillSurface,
                  overHero ? 'hover:bg-white/20' : 'hover:bg-white/70',
                )}
              >
                Log in
              </Link>
              <Link to="/register" className="cta-pill text-sm font-medium">
                <span>Start Booking</span>
              </Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((o) => !o)}
            className={cx(
              'grid size-11 place-items-center rounded-xl border transition-colors lg:hidden',
              pillSurface,
            )}
          >
            <span className="sr-only">Menu</span>
            <span className="flex w-4 flex-col gap-1.5">
              <span className="block h-px w-full bg-current" />
              <span className="block h-px w-full bg-current" />
            </span>
          </button>
        </div>
      </nav>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <div className="mx-4 mt-2 rounded-2xl border border-[#b6a38c]/40 bg-[#fbfaf6] p-4 text-[#3e3e3e] shadow-xl lg:hidden dark:border-ink-200 dark:bg-surface dark:text-ink-900">
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f5f0e8]"
            >
              Events
            </Link>
            <a
              href="/#experiences"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f5f0e8]"
            >
              Experiences
            </a>
            <Link
              to="/bookings"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f5f0e8]"
            >
              My Bookings
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-[#f5f0e8]"
              >
                Admin
              </Link>
            )}
          </div>
          <div className="mt-3 border-t border-[#e8dfd4] pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <span className="truncate text-sm font-semibold">{user.name}</span>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                    navigate('/login', { replace: true });
                  }}
                  className="cta-pill text-sm font-medium"
                >
                  <span>Log out</span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-xl border border-[#e8dfd4] bg-white px-4 py-2.5 text-center text-sm font-medium"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="cta-pill flex-1 text-center text-sm font-medium"
                >
                  <span>Start Booking</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
