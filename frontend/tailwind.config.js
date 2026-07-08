/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
        dark: {
          DEFAULT: '#0b141a',
          100: '#111b21',
          200: '#1f2c34',
          300: '#2a3942',
          400: '#3b4a54',
          500: '#8696a0',
        },
        accent: {
          green: '#00a884',
          blue: '#53bdeb',
          teal: '#008069',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        dark: {
          "primary": "#00a884",
          "secondary": "#53bdeb",
          "accent": "#008069",
          "neutral": "#1f2c34",
          "base-100": "#0b141a",
          "base-200": "#111b21",
          "base-300": "#1f2c34",
          "info": "#53bdeb",
          "success": "#00a884",
          "warning": "#f59e0b",
          "error": "#ef4444",
        },
      },
      {
        light: {
          "primary": "#008069",
          "secondary": "#0b141a",
          "accent": "#00a884",
          "neutral": "#f0f2f5",
          "base-100": "#ffffff",
          "base-200": "#f0f2f5",
          "base-300": "#e9edef",
          "info": "#0ea5e9",
          "success": "#00a884",
          "warning": "#f59e0b",
          "error": "#ef4444",
        },
      },
    ],
  },
};
