/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void:    '#06060a',
        surface: '#0d0d14',
        panel:   '#11111a',
        border:  '#1e1e2e',
        muted:   '#13131f',
        'text':      '#e8e8f0',
        'text-dim':  '#9090b0',
        'text-faint':'#55557a',
        'accent-green': '#6af79a',
        'accent-hot':   '#f76a6a',
      },
      fontFamily: {
        display: ['system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
