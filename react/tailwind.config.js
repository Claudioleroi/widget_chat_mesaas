/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  prefix: 'mesaas-',
  theme: {
    extend: {
      colors: {
        primary: 'var(--mesaas-primary, #10b981)',
        secondary: 'var(--mesaas-secondary, #60a5fa)',
        background: 'var(--mesaas-bg, #ffffff)',
        text: 'var(--mesaas-text, #1f2937)',
        'user-message': 'var(--mesaas-user-msg, #10b981)',
        'agent-message': 'var(--mesaas-agent-msg, #f3f4f6)',
      },
      fontFamily: {
        sans: ['var(--mesaas-font, system-ui)', 'sans-serif'],
      },
      borderRadius: {
        'mesaas': 'var(--mesaas-radius, 0.5rem)',
      },
      animation: {
        'slide-up': 'slideUp 0.3s ease-out',
        'fade-in': 'fadeIn 0.2s ease-out',
        'bounce-in': 'bounceIn 0.4s ease-out',
      },
      keyframes: {
        slideUp: {
          '0%': { transform: 'translateY(100%)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        bounceIn: {
          '0%': { transform: 'scale(0.3)', opacity: '0' },
          '50%': { transform: 'scale(1.05)' },
          '70%': { transform: 'scale(0.9)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
};
