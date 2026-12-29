/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace']
      },
      colors: {
        brand: {
          50: '#effafa',
          100: '#d7f2f2',
          200: '#b2e5e6',
          300: '#7cd1d4',
          400: '#41b3ba',
          500: '#23969f',
          600: '#1c7983',
          700: '#1b626c',
          800: '#1b5059',
          900: '#1a434b'
        }
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 6px 20px -10px rgba(15, 23, 42, 0.08)',
        elevated: '0 8px 30px -12px rgba(15, 23, 42, 0.14)'
      }
    }
  },
  plugins: []
};
