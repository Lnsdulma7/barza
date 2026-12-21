// Écran de secours si la base locale ne peut pas être mise à niveau au lancement (schéma 3 et suivants).
// La mise à niveau est « tout ou rien » : les données sont intactes, dans leur ancien format.
// Sans cet écran, l'app resterait blanche à chaque ouverture. Volontairement sans Svelte ni dépendance.
import { isNativeApp } from '../platform/native'
import { downloadBackup, exportStoredBackup } from '../db/backup-io'

export function showUpgradeFailure(target: HTMLElement, err: unknown) {
  console.error('Mise à niveau de la base impossible', err)
  target.replaceChildren()
  const box = document.createElement('section')
  box.className = 'upgrade-failure'
  box.style.cssText = 'max-width:28rem;margin:3rem auto;padding:1.5rem;display:grid;gap:1rem;text-align:center'
  const title = document.createElement('h1')
  title.textContent = 'Mise à jour impossible'
  const text = document.createElement('p')
  text.textContent = "La nouvelle version n'a pas pu convertir tes données. Rien n'est perdu : elles sont intactes sur ce téléphone. Exporte ta sauvegarde, puis réessaie."
  const status = document.createElement('p')
  status.setAttribute('role', 'status')
  const save = document.createElement('button')
  save.className = 'btn'
  save.textContent = 'Exporter ma sauvegarde'
  save.addEventListener('click', async () => {
    save.disabled = true
    try {
      await downloadBackup(await exportStoredBackup(__APP_VERSION__))
      status.textContent = isNativeApp() ? 'Sauvegarde prête : choisis où l\'enregistrer.' : 'Sauvegarde enregistrée dans tes Téléchargements.'
    } catch (e) {
      console.error('Export de secours impossible', e)
      status.textContent = "L'export n'a pas marché. Réessaie : tes données restent sur ce téléphone."
    } finally {
      save.disabled = false
    }
  })
  const retry = document.createElement('button')
  retry.className = 'btn secondary'
  retry.textContent = 'Réessayer'
  retry.addEventListener('click', () => window.location.reload())
  box.append(title, text, save, retry, status)
  target.append(box)
  // Annoncé tout de suite par le lecteur d'écran.
  title.tabIndex = -1
  title.focus()
}
