/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pink: { DEFAULT: '#F4A6C6', deep: '#C93A72', blush: '#FBD3E3', cream: '#FFF4F8', border: '#F3B6CD' },
        ink: '#2B3A6B',
        sky: { DEFAULT: '#CFE0FF', shadow: '#9DB6EC', line: '#A9BFEF', dot: '#D9E5FF', peri: '#7C98E4' },
        plum: '#6B1F45',
        wine: '#8A2552',
        rasp: '#B02E63',
        bluetext: '#3E5199',
        butter: '#FFE08A',
        streak: { 0: '#FBE3EC', 1: '#F7BCD3', 2: '#F28DB4', 3: '#DB4F88', 4: '#9E2A5A' },
      },
      fontFamily: {
        display: ['"Cherry Bomb One"', 'system-ui', 'sans-serif'],
        body: ['"Baloo 2"', 'system-ui', 'sans-serif'],
        pixel: ['"Pixelify Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        hard: '0 0 0 3px #fff, 8px 10px 0 #9DB6EC',
        'hard-sm': '4px 4px 0 #9DB6EC',
        'hard-xs': '3px 3px 0 #9DB6EC',
      },
      borderRadius: { card: '28px', 'card-lg': '40px' },
      borderWidth: { 3: '3px', 2.5: '2.5px' },
    },
  },
  plugins: [],
}
