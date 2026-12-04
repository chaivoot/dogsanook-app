import type { Config } from 'tailwindcss';

/**
 * Design tokens extracted from dogsanook.com / the /mommam demo page:
 * warm espresso background, golden-amber primary, fresh green logo accent,
 * blue "owner practiced" accent, and cream cards.
 */
const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#e9e4d8', // light warm gray-cream base background (deepest)
          bgSoft: '#ffffff', // elevated surface / section cards (white)
          bgSofter: '#ddd6c8', // hover / raised
          card: '#faf6ee', // cream card — distinct from white sections & page
          cream: '#2a2018', // PRIMARY TEXT (dark on light bg)
          gold: '#ffcb05', // brand yellow — button fills, progress
          goldDark: '#e6b800',
          goldText: '#9a6a00', // readable gold for TEXT/accents on light bg
          goldSoft: '#ffe9a3',
          teal: '#00848e', // brand teal (from the logo)
          tealDark: '#006b73',
          green: '#5f9a34', // success / "allowed" status (readable on light)
          greenDark: '#4e7f2b',
          blue: '#2563eb', // owner "practiced" accent
          blueDark: '#1d4ed8',
          ink: '#2a2018', // text on cards
          muted: '#6b6258', // muted text on light
          mutedInk: '#8a7f74', // muted text on cream/white cards
          line: '#06c755', // official LINE green
        },
      },
      fontFamily: {
        sans: ['Prompt', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        card: '1.25rem',
      },
      boxShadow: {
        card: '0 8px 24px -12px rgba(0,0,0,0.35)',
        soft: '0 2px 8px -2px rgba(0,0,0,0.15)',
      },
    },
  },
  plugins: [],
};

export default config;
