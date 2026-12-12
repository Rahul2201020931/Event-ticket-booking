import type { Config } from 'tailwindcss';

// Single source of truth for the palette (loaded from index.css via @config).
// Includes editorial warm neutrals inspired by luxury boutique showcases alongside ember/ink tokens.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ember: {
          50: '#fff5ef',
          100: '#ffe7d9',
          200: '#ffcaae',
          300: '#ffa577',
          400: '#ff7a3d',
          500: '#f45a17',
          600: '#d9430a', // decorative fills only (white text is 4.4:1: below AA)
          700: '#b3350b', // buttons (white text 6.1:1) and accent text on white
          800: '#8f2d10',
          900: '#74270f',
        },
        // Neutral scale + card surface are CSS variables (see index.css), so dark mode
        // swaps them in one place instead of adding dark: classes everywhere.
        ink: Object.fromEntries(
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900].map((s) => [s, `var(--ink-${s})`]),
        ),
        surface: 'var(--surface)',
      },
      fontFamily: {
        sans: ['"Lato"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        editorial: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      },
    },
  },
} satisfies Config;
