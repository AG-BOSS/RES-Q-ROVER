/** @type {import('tailwindcss').Config} */
// RES-Q ROVER — "Golden Hour Rescue Operations Board" design tokens.
// Panel colours are CSS variables (RGB triplets) so the whole board can
// shift environment palette between earthquake and flood modes.
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        command: {
          bg: 'rgb(var(--ops-bg) / <alpha-value>)',
          surface: 'rgb(var(--ops-surface) / <alpha-value>)',
          surfaceLight: 'rgb(var(--ops-surface-light) / <alpha-value>)',
          border: 'rgb(var(--ops-border) / <alpha-value>)',
          borderHighlight: 'rgb(var(--ops-border-highlight) / <alpha-value>)',
        },
        paper: '#f0ead8',
        rescue: {
          orange: '#f06414',
          yellow: '#f5b921',
          red: '#d92d20',
        },
        telemetry: {
          teal: '#2a9d8f',
          green: '#4c956c',
          amber: '#f5b921',
          red: '#d92d20',
        }
      },
      fontFamily: {
        display: ['"Barlow Condensed"', '"Arial Narrow"', 'sans-serif'],
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'Consolas', 'monospace'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'radar-sweep': 'sweep 4s linear infinite',
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      },
      keyframes: {
        sweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        }
      }
    },
  },
  plugins: [],
}
