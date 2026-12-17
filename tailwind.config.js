/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        // Madi Letkan / Lat-Kan AI 5-Color Brand Palette
        brand: {
          plum: '#7A2E4A',          // Soft Plum — Primary brand header & headings
          'plum-dark': '#61223A',   // Deeper Plum hover
          yellow: '#E7B14A',        // Sunflower Yellow — Warm golden accents & badges
          'yellow-dark': '#CF9932', // Deeper Sunflower hover
          rose: '#D76B7F',          // Rose Blush — Primary pill CTAs & voice mic
          'rose-dark': '#BE566A',   // Deeper Rose Blush hover
          ivory: '#FFFDF5',         // Ivory — Base background canvas
          dusty: '#F3D6DD',         // Dusty Rose — Soft borders, glows & tints
          ink: '#3B1A26',           // Warm Deep Plum text
          muted: '#7B5B67',         // Soft muted plum-gray secondary text
          // Legacy aliases kept mapped cleanly
          amber: '#E7B14A',
          'amber-dark': '#CF9932',
          cream: '#FFFDF5',
          border: '#F3D6DD',
          maroon: '#7A2E4A',
          'maroon-dark': '#61223A',
          gold: '#E7B14A',
          sand: '#F3D6DD',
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
