import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ShapeDef {
  id: string;
  color: string;
  viewBox: string;
  content: ReactNode;
}

const MORPH_SHAPES: ShapeDef[] = [
  {
    id: 'ticket',
    color: '#ffbcd9',
    viewBox: '0 0 88 88',
    content: (
      <path
        pathLength={1}
        d="M10 26h68v11a7 7 0 0 0 0 14v11H10V51a7 7 0 0 0 0-14V26ZM31 26v36"
      />
    ),
  },
  {
    id: 'arch',
    color: '#aed2f0',
    viewBox: '0 0 60 60',
    content: <path pathLength={1} d="M14 56V26a16 16 0 0 1 32 0v30z" />,
  },
  {
    id: 'spark',
    color: '#e02e2a',
    viewBox: '0 0 60 60',
    content: (
      <path
        pathLength={1}
        d="M30 2c2 16 12 26 28 28-16 2-26 12-28 28-2-16-12-26-28-28 16-2 26-12 28-28z"
      />
    ),
  },
  {
    id: 'vinyl',
    color: '#54a48a',
    viewBox: '0 0 60 60',
    content: (
      <>
        <circle pathLength={1} cx="30" cy="30" r="24" />
        <circle pathLength={1} cx="30" cy="30" r="7" />
        <path pathLength={1} d="M30 14v9M30 37v9M14 30h9M37 30h9" />
      </>
    ),
  },
  {
    id: 'stage-cube',
    color: '#3d54ec',
    viewBox: '0 0 60 60',
    content: (
      <>
        <path pathLength={1} d="M6 18 30 6l24 12-24 12z" />
        <path pathLength={1} d="M6 22l22 11v23L6 45z" />
        <path pathLength={1} d="M54 22 32 33v23l22-11z" />
      </>
    ),
  },
  {
    id: 'curtain-hour',
    color: '#ffbcd9',
    viewBox: '0 0 60 80',
    content: <path pathLength={1} d="M6 4H54L40 40L54 76H6L20 40Z" />,
  },
  {
    id: 'spotlight',
    color: '#aed2f0',
    viewBox: '0 0 60 80',
    content: (
      <>
        <circle pathLength={1} cx="30" cy="40" r="24" />
        <circle pathLength={1} cx="30" cy="40" r="7" />
        <path
          pathLength={1}
          d="M30 16V33M30 47V64M6 40H23M37 40H54M13 23L25 35M35 45L47 57M47 23L35 35M25 45L13 57"
        />
      </>
    ),
  },
  {
    id: 'starburst',
    color: '#54a48a',
    viewBox: '0 0 60 80',
    content: (
      <path
        pathLength={1}
        d="M30 2L54 19L40 29L54 40L40 51L54 61L30 78L6 61L20 51L6 40L20 29L6 19Z"
      />
    ),
  },
];

// Timeline: 8 morphing shapes -> centerpiece crest -> E monogram draw & fill -> E glides to navbar logo as curtain lifts
const MORPH_START_MS = 120;
const MORPH_STEP_MS = 130;
const MORPH_DRAW_MS = 230;
const CREST_START_MS = MORPH_START_MS + MORPH_STEP_MS * MORPH_SHAPES.length; // 1160ms
const LOGO_START_MS = CREST_START_MS + 1000; // 2160ms
const TAG_START_MS = CREST_START_MS + 1300; // 2460ms
const LOGO_MOVE_START_MS = LOGO_START_MS + 680; // 2840ms
const EXIT_START_MS = LOGO_MOVE_START_MS + 100; // 2940ms
const TOTAL_MS = EXIT_START_MS + 700; // ~3640ms

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Full-screen SVG stroke-morphing preloader inspired by janeshaus.com.
 * At the end, the architectural E monogram glides directly to the navbar brand logo as the curtain lifts.
 */
export function Preloader() {
  const [visible, setVisible] = useState(() => !prefersReducedMotion());
  const logoRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!visible) return;

    const computeLogoFlight = () => {
      const logoEl = logoRef.current;
      if (!logoEl) return;

      const logoRect = logoEl.getBoundingClientRect();
      const target = document.querySelector<HTMLElement>('[data-brand-logo]');
      const targetRect = target?.getBoundingClientRect();

      let dx = -window.innerWidth * 0.41;
      let dy = -window.innerHeight * 0.42;
      let scale = 0.16;

      if (targetRect && targetRect.width > 0 && logoRect.width > 0) {
        const currentCenterX = logoRect.left + logoRect.width / 2;
        const currentCenterY = logoRect.top + logoRect.height / 2;
        // Aim toward the left emblem of the brand logo
        const targetX = targetRect.left + Math.min(targetRect.width * 0.25, 22);
        const targetY = targetRect.top + targetRect.height / 2;

        dx = targetX - currentCenterX;
        dy = targetY - currentCenterY;
        scale = Math.max(0.14, Math.min(0.28, (targetRect.height * 0.9) / logoRect.height));
      }

      logoEl.style.setProperty('--move-x', `${dx}px`);
      logoEl.style.setProperty('--move-y', `${dy}px`);
      logoEl.style.setProperty('--move-scale', `${scale}`);
    };

    computeLogoFlight();
    window.addEventListener('resize', computeLogoFlight);

    const doneTimer = window.setTimeout(() => setVisible(false), TOTAL_MS);
    const dismissOnTouch = () => setVisible(false);
    window.addEventListener('touchstart', dismissOnTouch, { once: true, passive: true });

    return () => {
      window.removeEventListener('resize', computeLogoFlight);
      window.clearTimeout(doneTimer);
      window.removeEventListener('touchstart', dismissOnTouch);
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      data-testid="site-preloader"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Independent dark curtain layer so the E monogram can fly independently onto the navbar */}
      <div
        className="preloader-curtain absolute inset-0 bg-[#17151a]"
        style={{ animationDelay: `${EXIT_START_MS}ms` }}
      />

      <div className="relative z-10 h-full w-full">
        <div className="absolute left-1/2 top-1/2 aspect-[3/4] w-[clamp(11rem,24vw,17rem)] -translate-x-1/2 -translate-y-1/2">
          {/* Sequence 1: Rapidly drawn & fading geometric cultural shapes */}
          {MORPH_SHAPES.map((shape, index) => {
            const delay = MORPH_START_MS + MORPH_STEP_MS * index;
            return (
              <div
                key={shape.id}
                className="preloader-morph-item absolute inset-0"
                style={{
                  color: shape.color,
                  animationDelay: `${delay}ms, ${delay + MORPH_DRAW_MS}ms`,
                }}
              >
                <svg
                  viewBox={shape.viewBox}
                  width="100%"
                  height="100%"
                  preserveAspectRatio="xMidYMid meet"
                  className="preloader-svg overflow-visible"
                >
                  <g
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="preloader-draw-fast"
                    style={{ ['--draw-delay' as string]: `${delay}ms` }}
                  >
                    {shape.content}
                  </g>
                </svg>
              </div>
            );
          })}

          {/* Sequence 2: Intricate off-white Encore Proscenium & Spotlight Crest */}
          <div
            className="preloader-crest-item absolute inset-0 p-6 text-[#f3f3ef]"
            style={{ animationDelay: `${CREST_START_MS}ms, ${CREST_START_MS + 820}ms` }}
          >
            <svg
              viewBox="0 0 220 260"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
              className="preloader-svg overflow-visible"
            >
              <g
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="preloader-draw-crest"
                style={{ ['--draw-delay' as string]: `${CREST_START_MS}ms` }}
              >
                <path pathLength={1} d="M26 236V104a84 84 0 0 1 168 0v132" />
                <path pathLength={1} d="M44 236V108a66 66 0 0 1 132 0v128" />
                <path pathLength={1} d="M44 108c24 22 24 62 0 92M176 108c-24 22-24 62 0 92" />
                <path pathLength={1} d="M18 236h184M62 214h96" />
                <path
                  pathLength={1}
                  d="M110 52c4 22 14 32 36 36-22 4-32 14-36 36-4-22-14-32-36-36 22-4 32-14 36-36z"
                />
                <circle pathLength={1} cx="110" cy="162" r="24" />
                <circle pathLength={1} cx="110" cy="162" r="10" />
                <path pathLength={1} d="M110 130v12M110 182v12M78 162h12M130 162h12" />
              </g>
            </svg>
          </div>

          {/* Sequence 3: Architectural Encore Monogram that draws, fills, and flies toward the navbar logo */}
          <div
            ref={logoRef}
            data-testid="preloader-e-logo"
            className="preloader-logo-item absolute inset-0 text-[#f3f3ef]"
            style={{
              animationDelay: `${LOGO_START_MS}ms, ${LOGO_MOVE_START_MS}ms`,
            }}
          >
            <svg
              viewBox="0 0 220 300"
              width="100%"
              height="100%"
              preserveAspectRatio="xMidYMid meet"
              className="preloader-svg overflow-visible"
            >
              <g
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="preloader-draw-logo"
                style={{
                  ['--draw-delay' as string]: `${LOGO_START_MS}ms`,
                  ['--fill-delay' as string]: `${LOGO_START_MS + 380}ms`,
                }}
              >
                <path
                  pathLength={1}
                  d="M54 54H166V86H90V134H150V166H90V214H166V246H54V54Z"
                />
                <path
                  pathLength={1}
                  d="M158 106c2 10 8 16 18 18-10 2-16 8-18 18-2-10-8-16-18-18 10-2 16-8 18-18Z"
                />
              </g>
            </svg>
          </div>
        </div>

        {/* Bottom editorial tag */}
        <p
          className="preloader-tag absolute bottom-10 left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px] font-medium uppercase tracking-[0.26em] text-[#9b988e]"
          style={{ animationDelay: `${TAG_START_MS}ms, ${LOGO_MOVE_START_MS}ms` }}
        >
          curated live nights · encore
        </p>
      </div>
    </div>
  );
}
