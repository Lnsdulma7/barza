import type { CapacitorConfig } from '@capacitor/cli'

// Emballage Android de Storklang (v6). Le code est le même que la PWA : `npm run build:android`
// le construit dans dist-native/ (voir vite.config.ts) puis `cap sync` le copie dans android/.
const config: CapacitorConfig = {
  // Identifiant du paquet Android : DÉFINITIF dès la première publication sur Google Play.
  appId: 'app.storklang.android',
  appName: 'Storklang',
  webDir: 'dist-native',
  // https://localhost : origine stable pour IndexedDB (la progression reste liée à cette origine).
  server: { androidScheme: 'https' },
  android: {
    // Pas de contenu mixte ni de débogage web dans les versions de production.
    allowMixedContent: false,
  },
}

export default config
