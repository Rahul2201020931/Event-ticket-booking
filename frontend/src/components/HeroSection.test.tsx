import { act, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { HeroSection } from './EditorialSections';

// jsdom has no IntersectionObserver: a controllable fake lets the test "scroll".
type ObserverCallback = (entries: Array<{ isIntersecting: boolean }>) => void;
let observerCallback: ObserverCallback | null = null;

class FakeIntersectionObserver {
  constructor(callback: ObserverCallback) {
    observerCallback = callback;
  }
  observe() {}
  disconnect() {}
  unobserve() {}
}

function scrollHero(inView: boolean) {
  act(() => observerCallback?.([{ isIntersecting: inView }]));
}

function renderHero() {
  render(
    <MemoryRouter>
      <HeroSection isAuthenticated={false} onExplore={() => {}} />
    </MemoryRouter>,
  );
  return document.querySelector('section video') as HTMLVideoElement;
}

let playMock: ReturnType<typeof vi.fn<() => Promise<void>>>;

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', FakeIntersectionObserver);
  playMock = vi.fn<() => Promise<void>>(() => Promise.resolve());
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(playMock);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  observerCallback = null;
});

describe('HeroSection video sound', () => {
  it('plays the hero video with sound while the hero is on screen', () => {
    const video = renderHero();
    scrollHero(true);

    expect(video.muted).toBe(false);
    expect(screen.getByRole('button', { name: /mute hero video/i })).toBeInTheDocument();
  });

  it('stops the sound when the hero is scrolled out of view, and restores it on the way back', () => {
    const video = renderHero();
    scrollHero(true);

    scrollHero(false);
    expect(video.muted).toBe(true);

    scrollHero(true);
    expect(video.muted).toBe(false);
  });

  it('lets the visitor mute and unmute with the sound button', () => {
    const video = renderHero();
    scrollHero(true);

    fireEvent.click(screen.getByRole('button', { name: /^mute hero video/i }));
    expect(video.muted).toBe(true);

    // Muted by the visitor: scrolling away and back does not bring the sound back.
    scrollHero(false);
    scrollHero(true);
    expect(video.muted).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /unmute hero video/i }));
    expect(video.muted).toBe(false);
  });

  it('falls back to muted playback when the browser blocks sound, then unmutes on the first interaction', async () => {
    playMock.mockImplementationOnce(() =>
      Promise.reject(new DOMException('blocked', 'NotAllowedError')),
    );
    const video = renderHero();
    scrollHero(true);
    await act(async () => {});

    expect(video.muted).toBe(true);

    fireEvent.pointerDown(window);
    expect(video.muted).toBe(false);
  });
});
