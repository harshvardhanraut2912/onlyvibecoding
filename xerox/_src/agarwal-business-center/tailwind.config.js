/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx}',
    '../../_shared/**/*.{js,jsx}'
  ],
  theme: {
    extend: {
      colors: {
        ink: '#0F1B2D',
        brand: {
          // rgb() channel form so opacity utilities like bg-brand/10 work
          DEFAULT: 'rgb(var(--brand-rgb) / <alpha-value>)',
          d: 'rgb(var(--brand-d-rgb) / <alpha-value>)',
          l: 'rgb(var(--brand-l-rgb) / <alpha-value>)',
          g: 'rgb(var(--brand-g-rgb) / <alpha-value>)'
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'Inter', 'system-ui', 'Segoe UI', 'Roboto', 'sans-serif']
      },
      // Tailwind v3 has no 2xs/xs shadows or scale-98 — the JSX uses them, so define them here
      boxShadow: {
        '2xs': '0 1px 1px rgba(11, 22, 38, 0.05)',
        xs: '0 1px 2px rgba(11, 22, 38, 0.08)'
      },
      scale: {
        98: '0.98'
      }
    },
  },
  plugins: [],
};
