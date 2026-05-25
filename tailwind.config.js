// tailwind.config.js (Tailwind v4 uyumlu — plugin'ler CSS'te @plugin ile eklenir)
module.exports = {
  theme: {
    extend: {
      animation: {
        'scan': 'scan 1.5s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
      },
      keyframes: {
        scan: {
          '0%, 100%': { transform: 'translateY(-10px)' },
          '50%': { transform: 'translateY(32px)' },
        },
      },
      transitionTimingFunction: {
        'bounce-custom': 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
      }
    },
  },
  // Tailwind v4: plugins are loaded via @plugin in CSS, not here
  plugins: [],
}