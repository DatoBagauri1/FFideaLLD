const { colors, radius } = require('./theme/tokens.json');

const px = (scale) => Object.fromEntries(Object.entries(scale).map(([k, v]) => [k, `${v}px`]));

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './screens/**/*.{ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors,
      borderRadius: px(radius),
      fontFamily: {
        regular: ['Overpass_400Regular'],
        semibold: ['Overpass_600SemiBold'],
        bold: ['Overpass_700Bold'],
      },
    },
  },
  plugins: [],
};
