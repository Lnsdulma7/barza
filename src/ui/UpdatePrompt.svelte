<script lang="ts">
  import { t } from '../i18n'
  import { registerSW } from 'virtual:pwa-register'
  import { makeUpdateChecker } from './sw-update'

  let needRefresh = $state(false)
  let offlineReady = $state(false)

  const HOUR_MS = 60 * 60 * 1000

  const updateSW = registerSW({
    // Recherche d'une nouvelle version au retour sur l'app (elle reste souvent ouverte en arrière-plan) et toutes les heures.
    onRegisteredSW(_url, reg) {
      if (!reg) return
      const check = makeUpdateChecker(reg)
      void check()
      setInterval(() => void check(), HOUR_MS)
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void check() })
    },
    onNeedRefresh() { needRefresh = true },
    onOfflineReady() {
      offlineReady = true
      setTimeout(() => (offlineReady = false), 3000)
    },
  })
</script>

{#if needRefresh}
  <div class="toast card" role="status">
    <p><strong>{t('updatePrompt.nouvelle')}</strong></p>
    <div class="row">
      <button class="btn" onclick={() => updateSW(true)}>{t('updatePrompt.maj')}</button>
      <button class="btn secondary" onclick={() => (needRefresh = false)}>{t('updatePrompt.plusTard')}</button>
    </div>
  </div>
{:else if offlineReady}
  <div class="toast mini card" role="status"><p>{t('updatePrompt.horsLigne')}</p></div>
{/if}

<style>
  .toast { position: fixed; left: 12px; right: 12px; bottom: calc(var(--tabbar-h) + 12px + env(safe-area-inset-bottom)); z-index: 20; }
  /* En session (pas de barre d'onglets), le message passe en haut pour ne pas cacher les boutons de note. */
  :global(.no-tabbar) .toast { bottom: auto; top: calc(12px + env(safe-area-inset-top)); }
  .toast p { margin: 0 0 .5em; }
  /* Message hors-ligne : petite pastille centrée, sous les points de progression du premier lancement (audit UX, option A). */
  .toast.mini { left: 50%; right: auto; transform: translateX(-50%); width: max-content; max-width: calc(100% - 24px); padding: 8px 14px; border-radius: 999px; font-size: 14px; }
  :global(.no-tabbar) .toast.mini { top: calc(56px + env(safe-area-inset-top)); }
  .toast.mini p { margin: 0; }
  .row { display: flex; gap: 8px; }
  .row .btn { flex: 1; }
</style>
