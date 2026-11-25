module.exports = {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        dark: {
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
          950: '#030712',
        },
        cyber: {
          50: '#f0fdff',
          100: '#e0fbff',
          200: '#b3f5ff',
          300: '#80eeff',
          400: '#4de8ff',
          500: '#1ae8ff',
          600: '#00d4e8',
          700: '#00a8b8',
          800: '#008896',
          900: '#006b7a',
          950: '#00445a',
        },
        neon: {
          pink: '#ff006e',
          blue: '#00b4d8',
          purple: '#b900ff',
          green: '#00ff88',
        },
      },
      boxShadow: {
        glow: '0 0 20px rgba(26, 232, 255, 0.5)',
        'glow-lg': '0 0 40px rgba(26, 232, 255, 0.7)',
        'glow-pink': '0 0 20px rgba(255, 0, 110, 0.5)',
        'glow-purple': '0 0 20px rgba(185, 0, 255, 0.5)',
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'scan': 'scan 3s linear infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': {
            boxShadow: '0 0 20px rgba(26, 232, 255, 0.5)',
          },
          '50%': {
            boxShadow: '0 0 40px rgba(26, 232, 255, 0.8)',
          },
        },
        'scan': {
          '0%': { backgroundPosition: '0 0' },
          '100%': { backgroundPosition: '0 100%' },
        },
      },
    },
  },
  plugins: [],
};
