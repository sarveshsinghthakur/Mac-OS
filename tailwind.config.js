/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sf: [
          '-apple-system',
          'BlinkMacSystemFont',
          'SF Pro Display',
          'SF Pro Text',
          'Helvetica Neue',
          'Helvetica',
          'Arial',
          'sans-serif',
        ],
      },
      colors: {
        macos: {
          light: {
            bg: 'rgba(245, 245, 247, 0.75)',
            bgSolid: '#F5F5F7',
            text: '#1D1D1F',
            textSecondary: '#6E6E73',
            border: 'rgba(0, 0, 0, 0.1)',
            accent: '#007AFF',
            accentHover: '#0A84FF',
            destructive: '#FF3B30',
            success: '#34C759',
            warning: '#FF9500',
            menubar: 'rgba(245, 245, 247, 0.6)',
          },
          dark: {
            bg: 'rgba(40, 40, 42, 0.75)',
            bgSolid: '#28282A',
            text: '#F5F5F7',
            textSecondary: '#AEAEB2',
            border: 'rgba(255, 255, 255, 0.1)',
            accent: '#0A84FF',
            accentHover: '#409CFF',
            destructive: '#FF453A',
            success: '#30D158',
            warning: '#FF9F0A',
            menubar: 'rgba(40, 40, 42, 0.6)',
          },
        },
      },
      backdropBlur: {
        xs: '2px',
        '2xl': '40px',
        '3xl': '60px',
      },
      boxShadow: {
        window: '0 22px 70px 4px rgba(0, 0, 0, 0.25), 0 0 0 0.5px rgba(0, 0, 0, 0.18)',
        windowDark:
          '0 22px 70px 4px rgba(0, 0, 0, 0.6), 0 0 0 0.5px rgba(255, 255, 255, 0.1)',
        dock: '0 8px 24px rgba(0, 0, 0, 0.25), 0 0 0 0.5px rgba(0, 0, 0, 0.1)',
        menu: '0 10px 30px rgba(0, 0, 0, 0.18), 0 0 0 0.5px rgba(0, 0, 0, 0.1)',
        panel: '0 16px 40px rgba(0, 0, 0, 0.18), 0 0 0 0.5px rgba(0, 0, 0, 0.08)',
      },
      animation: {
        'bounce-mac': 'bounceMac 0.6s ease-in-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'scale-in': 'scaleIn 0.2s ease-out',
        'slide-down': 'slideDown 0.25s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        bounceMac: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        fadeIn: {
          from: { opacity: '0' },
          to: { opacity: '1' },
        },
        scaleIn: {
          from: { opacity: '0', transform: 'scale(0.95)' },
          to: { opacity: '1', transform: 'scale(1)' },
        },
        slideDown: {
          from: { opacity: '0', transform: 'translateY(-10px)' },
          to: { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
