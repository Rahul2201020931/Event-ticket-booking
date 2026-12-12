import { act, render, screen } from '@testing-library/react';
import { Preloader } from './Preloader';

describe('Preloader', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('renders the morphing preloader, targets the brand logo, and unmounts after exit', () => {
    vi.useFakeTimers();
    render(
      <>
        <a href="/" data-brand-logo>
          Encore
        </a>
        <Preloader />
      </>,
    );

    expect(screen.getByTestId('site-preloader')).toBeInTheDocument();
    expect(screen.getByText(/curated live nights · encore/i)).toBeInTheDocument();

    const eLogo = screen.getByTestId('preloader-e-logo');
    expect(eLogo.style.getPropertyValue('--move-x')).not.toBe('');
    expect(eLogo.style.getPropertyValue('--move-y')).not.toBe('');
    expect(eLogo.style.getPropertyValue('--move-scale')).not.toBe('');

    act(() => {
      vi.advanceTimersByTime(3700);
    });

    expect(screen.queryByTestId('site-preloader')).not.toBeInTheDocument();
  });

  it('skips the preloader when prefers-reduced-motion is enabled', () => {
    vi.spyOn(window, 'matchMedia').mockImplementation((query) => ({
      matches: query === '(prefers-reduced-motion: reduce)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    render(<Preloader />);

    expect(screen.queryByTestId('site-preloader')).not.toBeInTheDocument();
  });
});
