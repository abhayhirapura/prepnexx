/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#5B5CF6',
          secondary: '#7C3AED',
          accent: '#60A5FA',
          bgLight: '#FFFFFF',
          bgDark: '#0B0F19',
          cardLight: '#F8FAFC',
          cardDark: '#131C2E',
          borderLight: '#E2E8F0',
          borderDark: '#1E293B',
          textLightPrimary: '#111827',
          textLightSecondary: '#6B7280',
          textDarkPrimary: '#F9FAFB',
          textDarkSecondary: '#9CA3AF'
        }
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Poppins', 'sans-serif'],
      },
      borderRadius: {
        'premium': '20px',
        'super': '24px',
      },
      boxShadow: {
        'soft-glow': '0 8px 30px rgba(91, 92, 246, 0.08)',
        'purple-glow': '0 0 40px rgba(124, 58, 237, 0.15)',
        'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.07)',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'premium-gradient': 'linear-gradient(135deg, #5B5CF6 0%, #7C3AED 100%)',
        'dark-radial': 'radial-gradient(circle at top, #1e1b4b 0%, #090514 100%)',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-15px)' },
        }
      }
    },
  },
  plugins: [],
};
