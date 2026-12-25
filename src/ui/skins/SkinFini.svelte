<script lang="ts">
  // Annonce d'un skin de fête usé (v0.37) : après sa 5e utilisation, il rejoint l'album et l'objet reprend son allure.
  // Petit bandeau en bas de l'écran, 4 s, sans bloquer l'exercice. Animations réduites : il apparaît sans glisser.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { ackSkinsFinis, SKIN_BY_ID } from '../../db/objets-data'
  import { OBJETS } from '../../engine/objets'
  import { inventoryLive } from '../objets/session.svelte'
  import { skinIcon } from './store'

  let fini = $derived($inventoryLive.skins?.fini ?? [])
  let shown = $state<string | undefined>()
  $effect(() => {
    if (!fini.length || shown) return
    shown = fini[fini.length - 1]
    void ackSkinsFinis()
    setTimeout(() => (shown = undefined), 4200)
  })
  let d = $derived(shown ? SKIN_BY_ID.get(shown) : undefined)
</script>

{#if d}
  <a class="toast" href="#/profil/album" aria-live="polite">
    <img src={skinIcon(d.id)} alt="" width="34" height="34" />
    <span><b lang={getTargetLang()}>{d.ro}</b> {t('skinFini.texte', { nom: OBJETS[d.objet].nom })}</span>
  </a>
{/if}

<style>
  .toast { position: fixed; left: 12px; right: 12px; bottom: calc(14px + env(safe-area-inset-bottom)); z-index: 90; display: flex; gap: 10px; align-items: center;
    background: var(--surface-2); color: var(--text); text-decoration: none; border-radius: 14px; padding: 10px 12px; font-size: 14px; line-height: 1.35;
    box-shadow: inset 0 0 0 1px var(--ocre), 0 8px 24px rgba(0, 0, 0, .35); animation: in .3s ease-out both; max-width: 520px; margin: 0 auto; }
  :global(html:not(.no-tabbar)) .toast { bottom: calc(var(--tabbar-h) + 10px + env(safe-area-inset-bottom)); }
  img { image-rendering: pixelated; flex: none; }
  @keyframes in { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
  :global(.reduce-motion) .toast { animation: none; }
</style>
