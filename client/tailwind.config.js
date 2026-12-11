/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#050505',
        charcoal: {
          DEFAULT: '#121316',
          light: '#1A1B1F',
          lighter: '#23252B',
          border: 'rgba(255, 255, 255, 0.07)',
        },
        lime: {
          neon: '#D6FF80',
          dim: 'rgba(214, 255, 128, 0.14)',
        },
        turquoise: {
          neon: '#36E6B5',
          dim: 'rgba(54, 230, 181, 0.14)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        glowLime: '0 0 24px rgba(214, 255, 128, 0.18)',
        glowTeal: '0 0 24px rgba(54, 230, 181, 0.18)',
      },
    },
  },
  plugins: [],
};
