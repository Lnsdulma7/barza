import { mount } from 'svelte'
// Polices auto-hébergées, sous-ensembles latin + latin-ext seulement (ă â î ș ț).
import '@fontsource/inter/latin-400.css'
import '@fontsource/inter/latin-ext-400.css'
import '@fontsource/inter/latin-600.css'
import '@fontsource/inter/latin-ext-600.css'
import '@fontsource/fraunces/latin-600.css'
import '@fontsource/fraunces/latin-ext-600.css'
import './app.css'
import App from './App.svelte'
// Tôt, pour ne pas rater l'événement « beforeinstallprompt » (bouton Installer en O6).
import './ui/install.svelte'

const app = mount(App, { target: document.getElementById('app')! })

export default app
