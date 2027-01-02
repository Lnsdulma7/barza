// Une page chargée à la demande qui n'arrive pas (fichier absent du cache, réseau coupé, mise à jour entre-temps)
// laissait un écran blanc. Vite signale l'échec par « vite:preloadError » : on recharge une fois, puis on l'explique
// à l'écran, avec le détail de l'erreur. Volontairement sans Svelte ni dépendance ; la progression n'est pas touchée.
import { t } from '../i18n'
import { fetchLatestVersion, repairApp } from './sw-update'

const CLE = 'barza-rechargement'
/** Au-delà de ce délai, un nouvel échec a de nouveau droit à un rechargement silencieux. */
const DELAI = 60_000

export function surveillerChargements() {
  window.addEventListener('vite:preloadError', (event) => {
    const dernier = Number(sessionStorage.getItem(CLE) ?? 0)
    if (navigator.onLine && Date.now() - dernier > DELAI) {
      event.preventDefault()
      sessionStorage.setItem(CLE, String(Date.now()))
      location.reload()
      return
    }
    afficher(event.payload)
  })
}

function afficher(erreur: Error) {
  if (document.querySelector('.chargement-echec')) return
  const boite = document.createElement('section')
  boite.className = 'chargement-echec'
  boite.setAttribute('role', 'alert')
  boite.style.cssText =
    'position:fixed;inset:0;z-index:100;display:grid;align-content:center;gap:1rem;padding:1.5rem;text-align:center;background:var(--bg);color:var(--text)'
  const titre = document.createElement('h1')
  titre.textContent = t('chargement.titre')
  const detail = document.createElement('p')
  detail.style.cssText = 'font-size:12px;color:var(--text-2);overflow-wrap:anywhere'
  detail.textContent = `${__APP_VERSION__} · ${erreur.message}`
  const recharger = document.createElement('button')
  recharger.className = 'btn'
  recharger.textContent = t('chargement.recharger')
  recharger.addEventListener('click', () => location.reload())
  const reparer = document.createElement('button')
  reparer.className = 'btn secondary'
  reparer.textContent = t('chargement.reparer')
  // La réparation retélécharge l'app : jamais hors connexion.
  reparer.disabled = !navigator.onLine
  reparer.addEventListener('click', async () => {
    reparer.disabled = true
    // « En ligne » ne suffit pas (réseau sans débit, portail captif) : on ne vide le cache que si le site répond.
    if (await fetchLatestVersion(import.meta.env.BASE_URL)) await repairApp()
    else reparer.disabled = false
  })
  const note = document.createElement('p')
  note.style.cssText = 'font-size:14px;margin-top:-.5rem;color:var(--text-2)'
  note.textContent = t('chargement.gardee')
  // L'échec peut venir d'un chargement en arrière-plan : on peut toujours refermer.
  const fermer = document.createElement('button')
  fermer.className = 'btn secondary'
  fermer.textContent = t('chargement.fermer')
  fermer.addEventListener('click', () => boite.remove())
  boite.append(titre, recharger, reparer, note, fermer, detail)
  document.body.append(boite)
}
