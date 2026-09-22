import type { Config } from 'tailwindcss';
import colors from 'tailwindcss/colors';

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['"Newsreader"', 'Georgia', 'Cambria', 'serif'],
        mono: ['"JetBrains Mono"', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      colors: {
        canvas: '#FBFBFA',
        subtle: '#F7F6F3',
        charcoal: '#111111',
        muted: '#787774',
        borderline: '#EAEAEA',
        primary: colors.blue,
        pastel: {
          blue: '#E1F3FE',
          green: '#EDF3EC',
          yellow: '#FBF3DB',
          red: '#FDEBEC',
          blueText: '#1F6C9F',
          greenText: '#346538',
          yellowText: '#956400',
          redText: '#9F2F2D',
        }
      },
      transitionTimingFunction: {
        'spring': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'agency': 'cubic-bezier(0.32, 0.72, 0, 1)',
      },
      boxShadow: {
        'soft-ambient': '0 2px 12px -2px rgba(0, 0, 0, 0.04)',
        'word-page': '0 12px 32px -4px rgba(0, 0, 0, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
      }
    },
  },
  plugins: [],
};

export default config;
