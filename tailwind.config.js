/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Brand palette matching the Lat-Kan AI visual identity
        brand: {
          maroon: '#6B1D45',
          'maroon-dark': '#4E1331',
          teal: '#0F766E',
          'teal-dark': '#115E59',
          gold: '#D99B26',
          cream: '#FFFDF7',
          sand: '#F5EFE2',
        },
      },
      fontFamily: {
        sans: [
          '"Noto Sans Myanmar"',
          '"Myanmar Text"',
          'Pyidaungsu',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
