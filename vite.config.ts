/// <reference types="vitest/config" />
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import pkg from './package.json' with { type: 'json' }
import { packsManifest } from './scripts/packs-manifest.ts'
import { estADemande, estDessinDeBoss, langueDuFichier } from './scripts/precache-rules.ts'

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
    // version.json : lu hors du cache pour savoir si une version plus récente est en ligne (voir src/ui/sw-update.ts).
    {
      name: 'barza-version-json',
      generateBundle() {
        if (!native) this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: pkg.version }) })
      },
    },
    // a-la-demande.json : fichiers hors précache (contenu des autres langues, dessins de boss), pour les précharger en tâche de fond (src/ui/prechauffage.ts).
    {
      name: 'barza-a-la-demande',
      generateBundle(_opts, bundle) {
        if (native) return
        const langues: Record<string, string[]> = {}
        for (const nom of Object.keys(bundle)) {
          const l = langueDuFichier(nom)
          if (l) (langues[l] ??= []).push(nom)
        }
        const boss = Object.keys(bundle).filter(estDessinDeBoss)
        this.emitFile({ type: 'asset', fileName: 'a-la-demande.json', source: JSON.stringify({ langues, boss }) })
      },
    },
    // Empreinte de chaque pack de contenu : l'app ne recharge au démarrage que les packs dont l'empreinte a changé (src/db/packs-sync.ts).
    {
      name: 'barza-packs-manifest',
      resolveId: (id) => (id === 'virtual:packs-manifest' ? '\0virtual:packs-manifest' : undefined),
      load: (id) => (id === '\0virtual:packs-manifest' ? `export default ${JSON.stringify(packsManifest())}` : undefined),
    },
    VitePWA({
      disable: native,
      // « prompt » : l'app affiche « Nouvelle version disponible » au lieu de se mettre à jour seule.
      registerType: 'prompt',
      // Service worker écrit à la main (src/sw.ts) pour les rappels discrets (v0.10).
      strategies: 'injectManifest',
      srcDir: 'src',
      filename: 'sw.ts',
      includeAssets: ['icons/favicon-64-v4.png', 'icons/apple-touch-icon-v4.png', 'icons/badge-96.png'],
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
          { src: 'icons/icon-192-v4.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512-v4.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512-v4.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      injectManifest: {
        globPatterns: ['**/*.{js,css,html,svg,png,webp,woff2,json,pack}', '**/encourager-*.bin'],
        // Le paquet principal dépasse 2 Mio (v0.36), puis 4 Mio (v0.222 : le contenu des packs y est embarqué) :
        // il doit rester dans le cache hors-ligne. À terme, sortir les packs dans des morceaux chargés à la demande.
        // version.json doit toujours venir du réseau : il ne va pas dans le cache hors-ligne.
        globIgnores: ['**/version.json', '**/a-la-demande.json'],
        // Hors précache : contenu des langues autres que ro/fr/en et dessins de boss (scripts/precache-rules.ts), gardés à la demande par sw.ts.
        manifestTransforms: [(entries) => ({ manifest: entries.filter((e) => !estADemande(e.url)), warnings: [] })],
        maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
      },
    }),
  ],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    // Certains tests chargent tous les packs de contenu : plus de 5 s (limite par défaut) sur la machine de contrôle.
    testTimeout: 20_000,
  },
})
