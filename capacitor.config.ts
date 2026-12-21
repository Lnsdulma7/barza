import type { CapacitorConfig } from '@capacitor/cli'

// Emballage Android (v6) et iPhone (v7) de Storklang. Le code est le même que la PWA : `npm run build:android`
// le construit dans dist-native/ (voir vite.config.ts) puis `cap sync` le copie dans android/.
const config: CapacitorConfig = {
  // Identifiant du paquet : DÉFINITIF dès la première publication (Google Play pour Android, App Store pour iPhone).
  // BARZA_IOS=1 (script build:ios) choisit celui de l'iPhone ; le projet Xcode porte le même (ios/App/App.xcodeproj).
  appId: process.env.BARZA_IOS === '1' ? 'app.storklang.ios' : 'app.storklang.android',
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
