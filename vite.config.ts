import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

function normalizeBase(input: string | undefined) {
  if (!input || input === '/') return '/'
  const withSlash = input.startsWith('/') ? input : `/${input}`
  return withSlash.endsWith('/') ? withSlash : `${withSlash}/`
}

const base = normalizeBase(process.env.VITE_BASE)

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.svg', 'apple-touch-icon.png', 'pwa-192.png', 'pwa-512.png'],
      manifest: {
        name: 'Refrén — magyar zenei partijáték',
        short_name: 'Refrén',
        description: 'Pörgős magyar zenei társasjáték telefonra és tabletre.',
        lang: 'hu',
        theme_color: '#f08ec8',
        background_color: '#f4b6dc',
        display: 'standalone',
        orientation: 'any',
        start_url: base,
        scope: base,
        icons: [
          { src: 'pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff}'],
        navigateFallback: 'index.html',
      },
    }),
  ],
})
