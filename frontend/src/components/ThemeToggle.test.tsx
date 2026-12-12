import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeToggle } from './ThemeToggle';

beforeEach(() => {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
});

describe('ThemeToggle', () => {
  it('switches to dark mode, and remembers it', async () => {
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: /dark mode/i }));

    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem('encore.theme')).toBe('dark');
    expect(screen.getByRole('button', { name: /light mode/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('starts from the saved preference and can switch back', async () => {
    localStorage.setItem('encore.theme', 'dark');
    document.documentElement.classList.add('dark');
    render(<ThemeToggle />);

    await userEvent.click(screen.getByRole('button', { name: /light mode/i }));

    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem('encore.theme')).toBe('light');
  });
});
