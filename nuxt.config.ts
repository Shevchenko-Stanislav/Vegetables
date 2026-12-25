const rawBaseURL = process.env.NUXT_APP_BASE_URL || '/'
const baseURL = rawBaseURL.endsWith('/') ? rawBaseURL : `${rawBaseURL}/`

export default defineNuxtConfig({
  compatibilityDate: '2025-05-01',
  devtools: { enabled: false },
  ssr: false,

  modules: [
    '@nuxt/ui',
    '@pinia/nuxt',
    '@vite-pwa/nuxt'
  ],

  css: ['~/assets/css/main.css'],

  ui: {
    colorMode: false
  },

  icon: {
    clientBundle: {
      scan: true
    }
  },

  app: {
    baseURL,
    head: {
      title: 'Овощи — Кухонный калькулятор ТТК',
      htmlAttrs: { lang: 'ru' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'theme-color', content: '#ffffff' },
        { name: 'description', content: 'Офлайн-калькулятор технологических карт для кухни' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: `${baseURL}favicon.svg` },
        { rel: 'apple-touch-icon', href: `${baseURL}pwa-192x192.png` }
      ]
    }
  },

  pwa: {
    registerType: 'prompt',
    manifest: {
      name: 'Овощи — Калькулятор ТТК',
      short_name: 'Овощи ТТК',
      description: 'Офлайн кухонный калькулятор технологических карт',
      theme_color: '#ffffff',
      background_color: '#ffffff',
      display: 'standalone',
      lang: 'ru',
      start_url: baseURL,
      scope: baseURL,
      icons: [
        {
          src: 'pwa-192x192.png',
          sizes: '192x192',
          type: 'image/png'
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png'
        },
        {
          src: 'pwa-512x512.png',
          sizes: '512x512',
          type: 'image/png',
          purpose: 'any maskable'
        }
      ]
    },
    generateSW: {
      navigateFallback: `${baseURL}index.html`,
      globPatterns: ['**/*.{js,css,html,png,svg,ico,woff2,json}']
    },
    client: {
      installPrompt: true
    },
    devOptions: {
      enabled: false
    }
  }
})
