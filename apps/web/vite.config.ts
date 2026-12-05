import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, type Plugin } from 'vitest/config'
import { VitePWA } from 'vite-plugin-pwa'

/**
 * Preloads the default-language body fonts so Amharic text does not flash
 * in a fallback font (plan 1.6.4). Only runs for production builds, where
 * the hashed file names are known.
 */
function preloadBodyFonts(): Plugin {
  const wanted = [/noto-sans-ethiopic-ethiopic-400/, /inter-latin-400/]
  return {
    name: 'gasha:preload-body-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return []
        return Object.keys(ctx.bundle)
          .filter((file) => file.endsWith('.woff2') && wanted.some((re) => re.test(file)))
          .map((file) => ({
            tag: 'link',
            attrs: {
              rel: 'preload',
              as: 'font',
              type: 'font/woff2',
              href: `/${file}`,
              crossorigin: '',
            },
            injectTo: 'head' as const,
          }))
      },
    },
  }
}

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    preloadBodyFonts(),
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      registerType: 'prompt',
      // Registration is done by useRegisterSW in <PwaUpdateBanner />, so no script is injected.
      injectRegister: false,
      // Dev uses the MSW worker on scope "/", so the PWA worker is only built for production.
      devOptions: { enabled: false },
      manifest: {
        id: '/',
        name: 'GASHA ጋሻ',
        short_name: 'GASHA',
        description: 'GASHA ጋሻ',
        lang: 'am',
        dir: 'ltr',
        display: 'standalone',
        start_url: '/?source=pwa',
        scope: '/',
        theme_color: '#3A1636',
        background_color: '#FFFAF7',
        categories: ['lifestyle', 'social'],
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'pwa-maskable-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        // Lets people share a suspicious message to GASHA from another app. Verify on a real device.
        share_target: {
          action: '/ai-check?shared=1',
          method: 'GET',
          params: { title: 'title', text: 'text', url: 'url' },
        },
      },
      injectManifest: {
        rollupFormat: 'iife',
        globPatterns: ['**/*.{js,css,html,png,webp,woff2}'],
        // Guide screenshots (public/guides) load on demand; precaching them would bloat the offline shell.
        globIgnores: ['mockServiceWorker.js', 'guides/**'],
      },
    }),
  ],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
    include: ['src/**/*.test.{ts,tsx}'],
  },
})
