import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cellar: {
          50:  '#fdf8f0',
          100: '#f7ead6',
          200: '#efd3a8',
          300: '#e4b472',
          400: '#d8913e',
          500: '#c97421',
          600: '#a85c18',
          700: '#864516',
          800: '#6b3618',
          900: '#572e18',
          950: '#30160a',
        },
        wine: {
          300: '#d97fa8',
          500: '#9f1239',
          700: '#6b1229',
          900: '#3b0a18',
        },
        parchment: '#fdf6e3',
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Lato"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'float': 'float 3s ease-in-out infinite',
        'zzz': 'zzz 1.5s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        zzz: {
          '0%': { opacity: '0', transform: 'translate(0, 0) scale(0.6)' },
          '50%': { opacity: '1' },
          '100%': { opacity: '0', transform: 'translate(8px, -16px) scale(1)' },
        },
      },
    },
  },
  plugins: [],
} satisfies Config
