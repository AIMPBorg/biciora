/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: {
          950: '#070B14',
          900: '#0B1120',
          850: '#101829',
          800: '#162033',
          700: '#1F2C45',
        },
        neon: {
          50: '#f7ffe6',
          100: '#ecffc2',
          200: '#d8ff8a',
          300: '#bfff42',
          400: '#a3ff12',
          500: '#84e000',
          600: '#65b300',
          700: '#4b8600',
          800: '#3a6906',
          900: '#31570b',
        },
        aimpb: {
          50: '#eff8ff',
          100: '#dbeefe',
          200: '#bfe2fe',
          300: '#93cffd',
          400: '#38bdf8',
          500: '#0ea5e9',
          600: '#0284c7',
          700: '#0369a1',
          800: '#075985',
          900: '#0c4a6e',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
      boxShadow: {
        neon: '0 0 24px -4px rgba(163, 255, 18, 0.35)',
        aimpb: '0 0 24px -4px rgba(56, 189, 248, 0.3)',
      },
    },
  },
  plugins: [],
};
