/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: '1rem',
    },
    extend: {
      colors: {
        primary: {
          DEFAULT: '#8B5A2B',
          dark: '#6B4423',
          light: '#A67C52',
        },
        secondary: {
          DEFAULT: '#2F4F4F',
          light: '#3D6B6B',
        },
        accent: {
          DEFAULT: '#B8860B',
        },
        bg: {
          DEFAULT: '#FDF8F3',
          warm: '#F5E6D3',
        },
        surface: '#FFFFFF',
        ink: {
          primary: '#2C1810',
          secondary: '#6B5B4F',
          muted: '#9B8B7F',
        },
        border: '#E8DDD3',
        success: '#3D7A5A',
        warning: '#C77B3B',
        danger: '#A94442',
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Georgia', 'serif'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'paper': '0 1px 3px rgba(139, 90, 43, 0.08), 0 1px 2px rgba(139, 90, 43, 0.06)',
        'paper-lg': '0 10px 30px rgba(139, 90, 43, 0.1), 0 4px 10px rgba(139, 90, 43, 0.06)',
        'warm': '0 4px 20px rgba(139, 90, 43, 0.15)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
        'scan-line': 'scanLine 1.5s ease-in-out infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        scanLine: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(100%)' },
        },
      },
    },
  },
  plugins: [],
};
