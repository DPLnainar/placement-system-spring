/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#2563eb',
        secondary: '#1e40af',
        sage: {
          50: '#f4f7f5',
          100: '#e8eee9',
          200: '#d1ddd4',
          300: '#b9ccbf',
          400: '#a2bcab',
          500: '#8bab97', // Main Sage
          600: '#7a9d8c',
          700: '#638473',
          800: '#4d6659',
          900: '#364940',
        },
        softgray: {
          50: '#f9fafb',
          100: '#f3f4f6',
          200: '#e5e7eb',
          300: '#d1d5db',
          400: '#9ca3af',
          500: '#6b7280',
          600: '#4b5563',
          700: '#374151',
          800: '#1f2937',
          900: '#111827',
        },
        indigo: {
          950: '#1e1b4b',
        }
      },
      backgroundImage: {
        'glass-gradient': 'linear-gradient(to bottom right, #fdfbfb 0%, #ebedee 100%)',
      }
    },
  },
  plugins: [],
}
