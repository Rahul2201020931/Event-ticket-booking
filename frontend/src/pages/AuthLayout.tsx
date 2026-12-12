import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ThemeToggle } from '../components/ThemeToggle';

/** Split layout for login/register: editorial luxury brand panel + form. */
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-[#2c2c2c] lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-[#4a2f1e]/80 via-[#2c2c2c]/90 to-[#1f1f1d]" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 [background-image:radial-gradient(#e8dfd4_1px,transparent_1px)] [background-size:20px_20px]"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link
            to="/"
            data-brand-logo
            className="w-fit font-editorial text-3xl font-semibold tracking-wide text-white"
          >
            ✦ Encore
          </Link>
          <div>
            <p className="mb-3 text-xs uppercase tracking-[0.22em] text-[#b6a38c]">
              Private access to live nights
            </p>
            <p className="font-editorial text-6xl font-normal uppercase leading-[0.95] tracking-tight">
              Your next
              <br />
              front-row seat.
            </p>
            <p className="mt-5 max-w-md text-base leading-relaxed text-white/80">
              Concerts, conferences, sport and theatre. Browse freely, sign in to reserve in
              seconds, and manage every ticket in one place.
            </p>
          </div>
          <p className="text-sm text-[#b6a38c]">Encore · Curated Event Ticket Booking</p>
        </div>
      </div>
      <div className="relative flex items-center justify-center bg-ink-50 px-4 py-12 sm:px-8">
        <div className="absolute left-4 top-4 lg:hidden">
          <Link to="/" className="text-sm font-medium text-ink-600 hover:text-ink-900">
            ← Back to events
          </Link>
        </div>
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 inline-block font-editorial text-3xl font-semibold lg:hidden">
            ✦ Encore
          </Link>
          <h1 className="font-editorial text-4xl font-semibold tracking-tight text-ink-900">
            {title}
          </h1>
          <p className="mt-2 text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}
