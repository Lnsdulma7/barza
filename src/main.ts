import { mount } from 'svelte'
// Police unique Plus Jakarta Sans (choisie par Léo le 2026-12-16), auto-hébergée, sous-ensembles latin + latin-ext (ă â î ș ț).
import '@fontsource/plus-jakarta-sans/latin-400.css'
import '@fontsource/plus-jakarta-sans/latin-ext-400.css'
import '@fontsource/plus-jakarta-sans/latin-500.css'
import '@fontsource/plus-jakarta-sans/latin-ext-500.css'
import '@fontsource/plus-jakarta-sans/latin-600.css'
import '@fontsource/plus-jakarta-sans/latin-ext-600.css'
import '@fontsource/plus-jakarta-sans/latin-700.css'
import '@fontsource/plus-jakarta-sans/latin-ext-700.css'
import '@fontsource/plus-jakarta-sans/latin-800.css'
import '@fontsource/plus-jakarta-sans/latin-ext-800.css'
// Police de lecture des histoires (v0.16, demandée par Léo pour le récit).
import '@fontsource/literata/latin-400.css'
import '@fontsource/literata/latin-ext-400.css'
import './app.css'
import App from './App.svelte'
// Tôt, pour ne pas rater l'événement « beforeinstallprompt » (bouton Installer en O6).
import './ui/install.svelte'
import { markOpenedToday } from './ui/reminders'

const app = mount(App, { target: document.getElementById('app')! })

export default app

// Rappels discrets : noter l'ouverture du jour (aucun rappel ce jour-là) et effacer un rappel affiché.
markOpenedToday().catch(() => undefined)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') markOpenedToday().catch(() => undefined)
})
