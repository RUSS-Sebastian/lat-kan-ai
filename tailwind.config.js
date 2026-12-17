/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Locked Madi Letkan / Lat-Kan AI Brand Theme Palette
        brand: {
          plum: '#62183A',         // Primary / Brand — Royal Burmese Plum
          'plum-dark': '#49102A',  // Deep Plum hover
          amber: '#D9822B',        // Secondary / CTA — Sunlit Golden Amber
          'amber-dark': '#BE6E1E', // Amber hover
          rose: '#E27D86',         // Accent / Highlights — Soft Rose Blush
          cream: '#FDF7F4',        // Base / Background — Blush Cream
          ink: '#2A141F',          // Typography / Text — Plum Charcoal
          border: '#E8DCD5',       // Borders & Cards — Almond Rose
          // Legacy aliases kept mapped cleanly
          maroon: '#62183A',
          'maroon-dark': '#49102A',
          teal: '#0E6B64',
          'teal-dark': '#0A524C',
          gold: '#D9822B',
          sand: '#E8DCD5',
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
