/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#F4F2E9',
        ink: '#26301F',
        forest: '#2B3D2F',
        moss: '#7A8B6F',
        saffron: '#D9A441',
        rust: '#B5441E',
        clay: '#8C4A2F',
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Work Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
    },
  },
  plugins: [],
}
