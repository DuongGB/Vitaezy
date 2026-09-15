import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f5ff',
          100: '#e5edff',
          200: '#cddbfe',
          300: '#b4c6fc',
          400: '#92a7f9',
          500: '#6b82f6',
          600: '#4f5ded',
          700: '#3e46d9',
          800: '#333bb0',
          900: '#2c348d',
        }
      }
    },
  },
  plugins: [],
};

export default config;
