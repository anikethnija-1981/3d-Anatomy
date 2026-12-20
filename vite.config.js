import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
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
        'models/z-anatomy/draco/*.js',
        'models/z-anatomy/draco/*.wasm',
      ],
      manifest: {
        name: 'Interactive 3D Human Anatomy',
        short_name: 'Anatomy 3D',
        description: 'Explore the human body through interactive 3D anatomy models, lessons and quizzes.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        theme_color: '#F97316',
        background_color: '#111111',
        icons: [
          {
            src: '/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: '/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/models\//],
        globPatterns: ['**/*.{js,css,html,svg,wasm}'],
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
