import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  base: '/3d-Anatomy/',
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',
      includeAssets: [
        'anatomy-logo.png',
        'icon-192.png',
        'icon-512.png',
        'icon-maskable-512.png',
        'favicon-32x32.png',
        'favicon-64x64.png',
        'apple-touch-icon.png',
        'favicon.svg',
        'icons.svg',
        'models/z-anatomy/*.glb',
        'models/z-anatomy/draco/*.js',
        'models/z-anatomy/draco/*.wasm',
      ],
      manifest: {
        id: '/3d-Anatomy/',
        name: 'BIOPBL',
        short_name: 'BIOPBL',
        description: 'Explore the human body through interactive 3D anatomy models, lessons and quizzes.',
        start_url: '/3d-Anatomy/',
        scope: '/3d-Anatomy/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#F97316',
        background_color: '#111111',
        icons: [
          {
            src: '/3d-Anatomy/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/3d-Anatomy/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/3d-Anatomy/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        navigateFallback: '/3d-Anatomy/index.html',
        navigateFallbackDenylist: [/^\/3d-Anatomy\/models\//],
        globPatterns: ['**/*.{js,css,html,svg,wasm,glb}'],
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/.*\.(?:glb)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'anatomy-models',
              expiration: { maxEntries: 7, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\/models\/.*\.(?:glb|wasm|js)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'anatomy-models',
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 30 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|webp)$/,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'interface-assets',
              expiration: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 14 },
            },
          },
        ],
      },
      devOptions: {
        enabled: false,
      },
    }),
  ],
})
