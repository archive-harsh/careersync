/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        careersync: {
          bg: '#181B26',
          card: '#1f2330',
          border: '#2B2B2B',
          borderLight: '#3e4559',
          text: '#F4F4F0',
          textMuted: '#a0a09a',
          textDim: '#5c637a',
          accent: '#D4A15A',
          accentHover: '#C29250',
          accentLight: '#D4A15A20',
          green: '#768068',
          greenHover: '#5f6854',
          greenLight: '#76806820',
          red: '#EF5350',
          redHover: '#D34542',
          redLight: '#EF535010',
        }
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [],
}