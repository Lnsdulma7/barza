/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json' with { type: 'json' }

// Web : l'app est servie par GitHub Pages sous /barza/.
// Android (Capacitor, BARZA_NATIVE=1) : les fichiers sont dans l'app, à la racine, et le service worker
// est inutile (tout est déjà sur le téléphone ; les mises à jour passent par le store).
const native = process.env.BARZA_NATIVE === '1'
const base = process.env.BARZA_BASE ?? (native ? '/' : '/barza/')

export default defineConfig({
  base,
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  build: native ? { outDir: 'dist-native', emptyOutDir: true } : undefined,
  plugins: [
    svelte(),
    VitePWA({
      disable: native,
      // « prompt » : l'app affiche « Nouvelle version disponible » au lieu de se mettre à jour seule.
      registerType: 'prompt',
      // Service worker écrit à la main (src/sw.ts) pour les rappels discrets (v0.10).
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      includeAssets: ['icons/favicon-64-v3.png', 'icons/apple-touch-icon-v3.png', 'icons/badge-96.png'],
      manifest: {
        name: 'Barza — roumain de Moldavie',
        short_name: 'Barza',
        description: 'Apprendre le roumain parlé en Moldavie, hors-ligne.',
        lang: 'fr',
        start_url: base,
        scope: base,
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#f8f3e8',
        theme_color: '#f8f3e8',
        icons: [
          { src: 'icons/icon-192-v3.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512-v3.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512-v3.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,json,pack}', '**/encourager-*.bin'],
        // Le paquet principal dépasse 2 Mio (v0.36), puis 4 Mio (v0.222 : le contenu des packs y est embarqué) :
        // il doit rester dans le cache hors-ligne. À terme, sortir les packs dans des morceaux chargés à la demande.
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
        // Les pages statiques de confidentialité ne doivent pas être remplacées par l'appli.
        navigateFallbackDenylist: [/\/confidentialite\//],
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
})
