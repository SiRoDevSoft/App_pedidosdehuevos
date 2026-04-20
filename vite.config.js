import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name:             'Achawall Kuram',
        short_name:       'Kuram',
        description:      'Huevos frescos a domicilio en Mendoza',
        theme_color:      '#D97706',
        background_color: '#FFFBF0',
        display:          'standalone',
        start_url:        '/',
        icons: [
          {
            src:   '/icon-192.png',
            sizes: '192x192',
            type:  'image/png',
          },
          {
            src:   '/icon-512.png',
            sizes: '512x512',
            type:  'image/png',
            purpose: 'any maskable',
          },
        ],
      },
    }),
  ],
})
