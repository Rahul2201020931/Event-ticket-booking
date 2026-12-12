import { useState } from 'react';
import { cx } from '../lib/cx';
import { applyTheme, currentTheme, type Theme } from '../lib/theme';

interface ThemeToggleProps {
  className?: string;
  /** White styling for use over dark imagery, such as the home page hero video. */
  onDark?: boolean;
}

export function ThemeToggle({ className, onDark = false }: ThemeToggleProps) {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const isDark = theme === 'dark';

  const toggle = () => {
    const next: Theme = isDark ? 'light' : 'dark';
    applyTheme(next);
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Light mode' : 'Dark mode'}
      className={cx(
        'grid size-9 place-items-center rounded-lg ring-1 transition-colors',
        onDark
          ? 'bg-black/25 text-white ring-white/40 backdrop-blur-md hover:bg-white/15'
          : 'text-ink-700 ring-ink-200 hover:bg-ink-100',
        className,
      )}
    >
      <span aria-hidden="true">{isDark ? '☀' : '☾'}</span>
    </button>
  );
}
