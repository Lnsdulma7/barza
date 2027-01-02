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
import './ui/tons.css'
import './ui/exercice/socle.css'
import './ui/exercice/jour.css'
import './ui/exercice/regles.css'
import './ui/exercice/boss.css'
import './ui/exercice/jeux.css'
// Chargée avec l'app et non page par page : son chargement à la demande est le seul point commun
// aux pages de conjugaison signalées blanches par Léo (2027-01-02).
import './ui/conj/conj.css'
import App from './App.svelte'
// Tôt, pour ne pas rater l'événement « beforeinstallprompt » (bouton Installer en O6).
import './ui/install.svelte'
import { markOpenedToday } from './ui/reminders'

import { db } from './db/db'
import { surveillerChargements } from './ui/chargement-echec'
import { showUpgradeFailure } from './ui/upgrade-failure'
import { loadUiLang } from './i18n/ui-lang'
import { prechaufferPlusTard } from './ui/prechauffage'
import { marquerLancement, suivreLancement } from './lancement'

// La base est ouverte (et mise à niveau si besoin) avant l'app : si la mise à niveau échoue,
// un écran de secours permet d'exporter ses données au lieu d'une page blanche.
const target = document.getElementById('app')!
suivreLancement()
surveillerChargements()
// La langue de l'interface est lue avant le premier rendu : les textes ne changent plus en cours de route
// (changer de langue dans les Réglages recharge l'appli, voir src/i18n/ui-lang.ts).
db.open().then(
  () => loadUiLang().then(() => { mount(App, { target }); marquerLancement('montage') }),
  (err) => showUpgradeFailure(target, err),
)

prechaufferPlusTard()

// Rappels discrets : noter l'ouverture du jour (aucun rappel ce jour-là) et effacer un rappel affiché.
markOpenedToday().catch(() => undefined)
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') markOpenedToday().catch(() => undefined)
})

// Animation de la case carrée (`.sq`) : elle ne se joue qu'au toucher, jamais à l'affichage d'une case déjà cochée.
document.addEventListener('change', (e) => {
  const el = e.target
  if (el instanceof HTMLInputElement && el.classList.contains('sq')) {
    el.classList.remove('anim')
    void el.offsetWidth
    el.classList.add('anim')
  }
})
