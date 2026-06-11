// nuxt.config.ts
// Main configuration file for the OTA Dashboard Nuxt 4 application
export default defineNuxtConfig({
  // Nuxt 4 compatibility date (required for Nuxt 4)
  compatibilityDate: '2025-06-11',

  // Enable Vue DevTools during development (disable in production)
  devtools: { enabled: true },

  // Nuxt modules — @nuxtjs/tailwindcss handles Tailwind CSS integration
  modules: ['@nuxtjs/tailwindcss'],

  // By default Nuxt prefixes component names with their sub-folder
  // (e.g. charts/RevenueChart → <ChartsRevenueChart>).
  // pathPrefix: false lets us use <RevenueChart>, <StatCard> etc. directly.
  components: [
    { path: '~/components', pathPrefix: false },
  ],

  // App-level HTML head configuration
  app: {
    head: {
      title: 'OTA Dashboard — Booking Analytics',
      // Anti-FOUC: apply saved theme BEFORE Vue hydrates to prevent flash
      script: [
        {
          innerHTML: `(function(){var t=localStorage.getItem('ota-theme');if(t!=='light')document.documentElement.classList.add('dark');})();`,
          type: 'text/javascript',
        },
      ],
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: 'OTA Customer Tracking Dashboard for hotel booking analytics' },
      ],
      // Load Outfit font from Google Fonts for a modern, clean look
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;500;600;700;800&display=swap',
        },
      ],
    },
  },

  // TypeScript settings
  typescript: {
    strict: true,
    typeCheck: false, // Disable for faster dev builds; enable when needed
  },
})
