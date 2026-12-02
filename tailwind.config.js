/** @type {import('tailwindcss').Config} */
// Dear Future Me palette (see dear-future-me/tailwind.config.js), laid out like the Tsuru poster:
// cream paper ground, a flat green-deep color block, green ink type, peach and yellow as small accents.
// ink.deep is the darkest DFM green, for crane wing tips, pressed buttons and error emphasis.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  // Hover styles only on devices that really hover, so taps on phones don't leave links stuck in hover.
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        green: { deep: '#5D8E67', soft: '#9FD89C' },
        cream: '#F9F5ED',
        paper: { DEFAULT: '#FFFDF8', deep: '#EFE8D8' },
        line: '#D4C99A',
        yellow: { soft: '#FEE188' },
        peach: '#FFD1BD',
        blue: { soft: '#B7E3FF' },
        // ink = body text (6.9:1 on cream); ink-muted = secondary text (5:1). green-deep is 3.5:1: large type and shapes only.
        ink: { DEFAULT: '#3A5C42', muted: '#4F6F57', deep: '#22372A' },
      },
      fontFamily: {
        serif: ['Fraunces', 'Georgia', 'serif'],
        comfortaa: ['Comfortaa', 'sans-serif'],
        caveat: ['Caveat', 'cursive'],
      },
      maxWidth: { page: '76rem' },
      transitionTimingFunction: { paper: 'cubic-bezier(0.22, 1, 0.36, 1)' },
    },
  },
  plugins: [],
};
