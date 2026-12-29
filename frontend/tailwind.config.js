/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1B5E3C',
          hover: '#154B30',
          light: '#EAF3EE',
          dark: '#0F3B25',
        },
        saffron: {
          DEFAULT: '#C96A1B',
          hover: '#A85614',
          light: '#FDF3E9',
        },
        surface: {
          DEFAULT: '#FAF9F6',
          card: '#FFFFFF',
          muted: '#F2F1EC',
        },
        ink: {
          DEFAULT: '#1F2421',
          muted: '#555E58',
          subtle: '#6E7771',
        },
        border: {
          DEFAULT: '#E2E0D8',
          strong: '#C9C6BB',
        },
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Noto Sans',
          'Noto Sans Devanagari',
          'Noto Sans Malayalam',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};
