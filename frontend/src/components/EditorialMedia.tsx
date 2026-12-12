import { useEffect, useRef, useState } from 'react';
import { cx } from '../lib/cx';

interface EditorialImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
}

/** Renders a photo from `/assets/...` and gracefully keeps an editorial backdrop if missing. */
export function EditorialImage({
  src,
  alt,
  className,
  fallbackGradient = 'from-[#3e352d] via-[#6d5d4e] to-[#b6a38c]',
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cx(
        'relative isolate overflow-hidden bg-gradient-to-br',
        fallbackGradient,
        className,
      )}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.6)_1px,transparent_1px)] [background-size:18px_18px]"
      />
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="relative z-10 h-full w-full object-cover transition-transform duration-[1400ms] ease-[cubic-bezier(0.19,0.91,0.36,0.99)]"
        />
      )}
    </div>
  );
}

interface EditorialVideoProps {
  src: string;
  poster?: string;
  /** When true, positions the media container absolutely to fill its parent section. */
  fill?: boolean;
  /** Controls whether playback should start immediately or only when active. */
  active?: boolean;
  className?: string;
  fallbackClassName?: string;
  /** Plays with sound when false. Ambient videos stay muted (the default). */
  muted?: boolean;
  /** Called when the browser refuses to play with sound before the visitor has interacted. */
  onSoundBlocked?: () => void;
}

/** Renders an ambient looping video (muted unless told otherwise) from `/assets/...` with an atmospheric fallback if missing. */
export function EditorialVideo({
  src,
  poster,
  fill = false,
  active = true,
  className,
  fallbackClassName = 'bg-gradient-to-br from-[#2a211b] via-[#4a3728] to-[#2c2c2c]',
  muted = true,
  onSoundBlocked,
}: EditorialVideoProps) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  // Kept in a ref so a new callback identity does not restart playback.
  const onSoundBlockedRef = useRef(onSoundBlocked);
  useEffect(() => {
    onSoundBlockedRef.current = onSoundBlocked;
  });

  useEffect(() => {
    const el = videoRef.current;
    if (!el || videoFailed) return;
    el.muted = muted;
    el.defaultMuted = muted;
    try {
      if (active) {
        const playback = el.play();
        if (playback && typeof playback.catch === 'function') {
          playback.catch((error: unknown) => {
            // Browsers block sound until the visitor interacts with the page:
            // keep the video playing silently and let the caller retry later.
            if (muted || !(error instanceof DOMException) || error.name !== 'NotAllowedError') {
              return;
            }
            el.muted = true;
            onSoundBlockedRef.current?.();
            el.play()?.catch(() => {});
          });
        }
      } else {
        el.pause();
      }
    } catch {
      // Ignore unsupported media playback APIs in test environments
    }
  }, [active, src, videoFailed, muted]);

  return (
    <div
      className={cx(
        fill ? 'absolute inset-0 h-full w-full' : 'relative',
        'isolate overflow-hidden',
        fallbackClassName,
        className,
      )}
    >
      {poster && !posterFailed && (
        <img
          src={poster}
          alt=""
          aria-hidden="true"
          onError={() => setPosterFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {!videoFailed && (
        <video
          key={src}
          ref={videoRef}
          src={src}
          autoPlay={active}
          muted={muted}
          loop
          playsInline
          preload="auto"
          poster={!posterFailed ? poster : undefined}
          onError={() => setVideoFailed(true)}
          className="relative z-10 h-full w-full object-cover"
        />
      )}
    </div>
  );
}
