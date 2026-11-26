/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        carbon: { DEFAULT: '#141414', 50: '#1A1918', 100: '#1F1E1C', 200: '#262523', 300: '#302E2B', 400: '#3D3A36', 500: '#57534D' },
        paper: { DEFAULT: '#F7F5EF', 2: '#EFEBE1', 3: '#E3DDCF' },
        kraft: { DEFAULT: '#D8C8A8', 2: '#C9B48D', ink: '#3B2F1E' },
        mute: { 1: '#B9B4A8', 2: '#8F8A7F', 3: '#6B675F' },
        azul: { DEFAULT: '#527BEE', ink: '#2F55C4' },
        verde: { DEFAULT: '#42B883', ink: '#1C7A52' },
        amarillo: { DEFAULT: '#F4CE46', ink: '#7D5F00' },
        violeta: { DEFAULT: '#9C6CE0', ink: '#6B3FB8' },
        naranja: { DEFAULT: '#EF9145', ink: '#A8520F' },
        rojo: { DEFAULT: '#E75B60', ink: '#B3313A' },
        rumbo: '#5FB3A8', obra: '#E0825A', saber: '#E2BC54', lazos: '#D486B0'
      },
      fontFamily: {
        display: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 0 rgba(255,255,255,.06) inset, 0 10px 30px -10px rgba(0,0,0,.65), 0 2px 6px rgba(0,0,0,.35)',
        lift: '0 1px 0 rgba(255,255,255,.08) inset, 0 24px 40px -14px rgba(0,0,0,.75), 0 6px 14px rgba(0,0,0,.4)',
        sheet: '0 -20px 60px rgba(0,0,0,.6)'
      },
      screens: { xs: '380px' }
    }
  },
  plugins: []
};
