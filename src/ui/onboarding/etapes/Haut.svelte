<script lang="ts">
  // Haut des écrans du parcours (planche parcours4) : retour (ou fermer au premier écran) et barre d'étapes verte.
  import { t } from '../../../i18n'

  let { etape, total, onretour }: { etape: number; total: number; onretour: () => void } = $props()
  const ferme = $derived(etape === 1)
</script>

<div class="pt-haut">
  <button class="pt-retour" aria-label={t(ferme ? 'parcours.passer' : 'parcours.retour')} onclick={onretour}>
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d={ferme ? 'M6 6l12 12M18 6L6 18' : 'M15 5l-7 7 7 7'} /></svg>
  </button>
  <div class="pt-segs" role="img" aria-label={t('parcours.etapeAria', { n: etape, total })}>
    {#each Array.from({ length: total }) as _, i}<i class:on={i < etape}></i>{/each}
  </div>
</div>

<style>
  .pt-haut { display: flex; align-items: center; gap: 12px; min-height: 44px; }
  .pt-retour { width: 44px; height: 44px; margin-left: -12px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .pt-segs { flex: 1; display: flex; gap: 5px; }
  .pt-segs i { flex: 1; height: 10px; border-radius: 6px; background: var(--surface-2); }
  .pt-segs i.on { background: var(--sq-on); }
</style>
