import type { Config } from 'tailwindcss';

// Single source of truth for the palette (loaded from index.css via @config).
// One accent ("ember") + one neutral ("ink"). Category colours live in src/lib/categories.ts.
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
          600: '#d9430a', // buttons: white text 4.6:1
          700: '#b3350b', // accent text on white: 6.3:1
          800: '#8f2d10',
          900: '#74270f',
        },
        ink: {
          50: '#f7f7f5',
          100: '#eeeeea',
          200: '#dcdcd5',
          300: '#bdbdb3',
          400: '#94948a',
          500: '#6f6f66', // secondary text on white: 5.1:1
          600: '#56564f',
          700: '#3f3f3a',
          800: '#272724',
          900: '#171715',
        },
      },
      fontFamily: {
        sans: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['"Space Grotesk"', '"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
    },
  },
} satisfies Config;
