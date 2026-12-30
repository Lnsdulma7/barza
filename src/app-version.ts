// Version de l'app, injectée à la compilation par Vite (`define`). Déclarée ici pour les fichiers que le contrôle de types « node » lit sans src/vite-env.d.ts.
declare const __APP_VERSION__: string | undefined
export const APP_VERSION: string = typeof __APP_VERSION__ === 'undefined' ? 'dev' : __APP_VERSION__
