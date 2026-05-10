/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#060609',
        surface: '#0d0d14',
        panel:   '#12121c',
        muted:   '#1a1a2a',
        border:  '#1e1e2e',
        text: {
          DEFAULT: '#e4e4f4',
          dim:     '#aaaacc',
          faint:   '#667788',
        },
        'accent-green': '#6af79a',
        'accent-hot':   '#f76a6a',
        'accent-cyan':  '#6af7e8',
        'accent-amber': '#f7c46a',
      },
      fontFamily: {
        sans:    ['DM Sans', 'system-ui', 'sans-serif'],
        mono:    ['JetBrains Mono', 'monospace'],
        display: ['DM Serif Display', 'Georgia', 'serif'],
      },
      keyframes: {
        pulse2: { '0%,100%': { opacity: '1' }, '50%': { opacity: '0.4' } },
      },
      animation: {
        'pulse-slow': 'pulse2 2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
