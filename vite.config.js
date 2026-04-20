import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name:             'Achawall Kuram',
        short_name:       'Kuram',
        description:      'Huevos frescos a domicilio en Mendoza',
        theme_color:      '#D97706',
        background_color: '#FFFBF0',
        display:          'standalone',
        start_url:        '/',
        icons: [
          { src: '/icon-192.jpg', sizes: '192x192', type: 'image/jpeg' },
          { src: '/icon-512.jpg', sizes: '512x512', type: 'image/jpeg' },
        ],
      },
    }),
  ],
})
