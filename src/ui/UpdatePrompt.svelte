<script lang="ts">
  import { registerSW } from 'virtual:pwa-register'

  let needRefresh = $state(false)
  let offlineReady = $state(false)

  const updateSW = registerSW({
    onNeedRefresh() { needRefresh = true },
    onOfflineReady() {
      offlineReady = true
      setTimeout(() => (offlineReady = false), 4000)
    },
  })
</script>

{#if needRefresh}
  <div class="toast card" role="status">
    <p><strong>Nouvelle version disponible.</strong></p>
    <div class="row">
      <button class="btn" onclick={() => updateSW(true)}>Mettre à jour</button>
      <button class="btn secondary" onclick={() => (needRefresh = false)}>Plus tard</button>
    </div>
  </div>
{:else if offlineReady}
  <div class="toast card" role="status"><p>Barza fonctionne maintenant hors-ligne.</p></div>
{/if}

<style>
  .toast { position: fixed; left: 12px; right: 12px; bottom: calc(var(--tabbar-h) + 12px + env(safe-area-inset-bottom)); z-index: 20; }
  /* En session (pas de barre d'onglets), le message passe en haut pour ne pas cacher les boutons de note. */
  :global(.no-tabbar) .toast { bottom: auto; top: calc(12px + env(safe-area-inset-top)); }
  .toast p { margin: 0 0 .5em; }
  .row { display: flex; gap: 8px; }
  .row .btn { flex: 1; }
</style>
