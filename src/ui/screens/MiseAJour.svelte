<script lang="ts">
  import { t } from '../../i18n'
  import { fetchLatestVersion, isNewerVersion, repairApp } from '../sw-update'

  type Etat = 'repos' | 'recherche' | 'aJour' | 'horsConnexion' | 'telechargement' | 'bloquee'
  let etat = $state<Etat>('repos')
  let latest = $state('')

  async function chercher() {
    etat = 'recherche'
    const reg = await navigator.serviceWorker?.getRegistration()
    try { await reg?.update() } catch { /* hors connexion : la lecture de version.json le dira */ }
    const v = await fetchLatestVersion(import.meta.env.BASE_URL)
    if (!v) { etat = 'horsConnexion'; return }
    latest = v
    if (!isNewerVersion(v, __APP_VERSION__)) { etat = 'aJour'; return }
    // Une version plus récente existe : on laisse 20 s au téléphone pour l'installer (le message « Nouvelle version » apparaît alors).
    etat = 'telechargement'
    await new Promise((r) => setTimeout(r, 20_000))
    if (etat === 'telechargement') etat = reg?.waiting ? 'telechargement' : 'bloquee'
  }
</script>

<h2>{t('updatePrompt.titre')}</h2>
<button class="btn secondary block" onclick={chercher} disabled={etat === 'recherche'}>
  {etat === 'recherche' ? t('updatePrompt.recherche') : t('updatePrompt.chercher')}
</button>
{#if etat === 'aJour'}<p class="muted note">{t('updatePrompt.aJour')}</p>{/if}
{#if etat === 'horsConnexion'}<p class="muted note">{t('updatePrompt.horsConnexion')}</p>{/if}
{#if etat === 'telechargement'}<p class="muted note">{t('updatePrompt.telechargement', { version: latest })}</p>{/if}
{#if etat === 'bloquee'}
  <p class="note">{t('updatePrompt.bloquee', { version: latest })}</p>
  <p class="muted note">{t('updatePrompt.reparerNote')}</p>
  <button class="btn block" onclick={() => void repairApp()}>{t('updatePrompt.reparer')}</button>
{/if}
