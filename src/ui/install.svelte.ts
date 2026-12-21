// Installation de la PWA : on garde l'événement « beforeinstallprompt » d'Android/Chrome
// pour proposer « Installer Barza » au bon moment (O6).
import { isNativeApp } from '../platform/native'

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

export const install = $state({
  available: false,
  installed:
    typeof window !== 'undefined' &&
    (isNativeApp() ||
      window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true),
})

let deferred: InstallPromptEvent | null = null

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPromptEvent
    install.available = true
  })
  window.addEventListener('appinstalled', () => {
    install.installed = true
    install.available = false
    deferred = null
  })
}

/** Ouvre la fenêtre d'installation du navigateur. Renvoie vrai si acceptée. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false
  await deferred.prompt()
  const { outcome } = await deferred.userChoice
  deferred = null
  install.available = false
  if (outcome === 'accepted') install.installed = true
  return outcome === 'accepted'
}
