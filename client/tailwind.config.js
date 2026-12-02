/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#238636',
          dark: '#1A6829',
          light: '#E7F5EA',
          50: '#F2FAF4',
        },
        cream: {
          DEFAULT: '#FAF9F5',
          soft: '#F4F6F0',
          border: '#E2E9E1',
        },
        forest: {
          DEFAULT: '#162B1D',
          muted: '#4B6353',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
