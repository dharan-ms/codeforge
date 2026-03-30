/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', '"Fira Code"', 'monospace'],
      },
      colors: {
        surface: {
          950: '#080c11', 900: '#0d1117', 800: '#161b22',
          700: '#21262d', 600: '#30363d', 500: '#484f58',
          400: '#6e7681', 300: '#8b949e', 200: '#b1bac4', 100: '#e6edf3',
        },
        accent: {
          DEFAULT: '#58a6ff', hover: '#79b8ff', muted: '#1f6feb',
          green: '#3fb950', red: '#f85149', yellow: '#d29922', orange: '#f0883e',
        },
      },
      animation: {
        'fade-in': 'fadeIn .15s ease-out',
        'slide-up': 'slideUp .2s ease-out',
        blink: 'blink 1s step-end infinite',
      },
      keyframes: {
        fadeIn: { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(6px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        blink: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
      },
    },
  },
  plugins: [],
}
