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
          50: '#faf8f3',   // Very light warm cream (closest to logo background)
          100: '#f5f1e8',  // Light warm beige
          200: '#e8e0d1',  // Soft warm beige
          300: '#d9cdb8',  // Medium warm beige
          400: '#c4b39a',  // Rich warm beige
          500: '#b8a68a',  // Main warm beige (from logo background tone)
          600: '#9d8a6f',  // Deeper warm beige
          700: '#7d6d57',  // Dark warm beige
          800: '#5f5242',  // Very dark warm beige
          900: '#4a3f33',  // Darkest warm beige
        },
      },
    },
  },
  plugins: [],
}

