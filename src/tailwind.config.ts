import type { Config } from 'tailwindcss'

// Tailwind CSS configuration for the OTA Dashboard
export default {
  // Enable class-based dark mode — add/remove 'dark' class on <html> to switch
  darkMode: 'class',

  // Tell Tailwind which files to scan for class names
  content: [
    './app/**/*.{vue,js,ts,jsx,tsx}',
    './nuxt.config.ts',
  ],

  theme: {
    extend: {
      // Use Outfit as the default sans-serif font
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
      },

      // Custom color for the deep navy sidebar/background
      colors: {
        navy: {
          950: '#07090f',
          900: '#0a0f1e',
          800: '#0f172a',
          700: '#162032',
          600: '#1e2d42',
        },
      },

      // Subtle gradient backgrounds for cards
      backgroundImage: {
        'card-sky': 'linear-gradient(135deg, rgba(14,165,233,0.08) 0%, transparent 60%)',
        'card-emerald': 'linear-gradient(135deg, rgba(16,185,129,0.08) 0%, transparent 60%)',
        'card-amber': 'linear-gradient(135deg, rgba(245,158,11,0.08) 0%, transparent 60%)',
        'card-rose': 'linear-gradient(135deg, rgba(244,63,94,0.08) 0%, transparent 60%)',
        'card-violet': 'linear-gradient(135deg, rgba(139,92,246,0.08) 0%, transparent 60%)',
      },
    },
  },

  plugins: [],
} satisfies Config
