import type { ReactNode } from 'react';
import { ThemeToggle } from '../components/ThemeToggle';

/** Split layout for login/register: brand panel + form. */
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
      <div className="relative hidden overflow-hidden bg-black lg:block">
        <div className="absolute inset-0 bg-gradient-to-br from-ember-600 via-fuchsia-700 to-ink-900 opacity-90" />
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 [background-image:radial-gradient(white_1px,transparent_1px)] [background-size:18px_18px]"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <p className="font-display text-2xl font-bold">✦ Encore</p>
          <div>
            <p className="font-display text-5xl font-bold leading-tight">
              Your next
              <br />
              front-row seat.
            </p>
            <p className="mt-4 max-w-md text-lg text-white/85">
              Concerts, conferences, sport and theatre. Book in seconds, cancel any time before the
              curtain rises.
            </p>
          </div>
          <p className="text-sm text-white/70">Encore · Event ticket booking</p>
        </div>
      </div>
      <div className="relative flex items-center justify-center px-4 py-12 sm:px-8">
        <ThemeToggle className="absolute right-4 top-4" />
        <div className="w-full max-w-md">
          <p className="mb-8 font-display text-2xl font-bold lg:hidden">✦ Encore</p>
          <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
          <p className="mt-2 text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </main>
  );
}
