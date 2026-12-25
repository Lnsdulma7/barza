<script lang="ts">
  // Skins sortis d'un coffre de fête (v0.37) : appliqués d'office ; un toucher les garde « pour plus tard », dans le sac.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { OBJETS } from '../../engine/objets'
  import { SKIN_USES } from '../../engine/skins'
  import { applySkinNow, SKIN_BY_ID, storeSkinNow } from '../../db/objets-data'
  import { inventoryLive } from '../objets/session.svelte'
  import { objetIcon } from '../coeurs/store'
  import { skinIcon } from './store'

  let { ids }: { ids: string[] } = $props()
  let inv = $derived($inventoryLive)
  const defs = $derived(ids.map((id) => SKIN_BY_ID.get(id)!).filter(Boolean))

  function toggle(id: string) {
    const d = SKIN_BY_ID.get(id)
    if (!d) return
    if (inv.skins?.worn?.[d.objet]?.id === id) void storeSkinNow(d.objet)
    else void applySkinNow(id)
  }
</script>

<div class="list">
  {#each defs as d (d.id)}
    {@const on = inv.skins?.worn?.[d.objet]?.id === d.id}
    <div class="it" class:on>
      <span class="ico"><img class="px" src={skinIcon(d.id)} alt="" width="34" height="34" /><img class="mini px" src={objetIcon(d.objet)} alt="" width="16" height="16" /></span>
      <span class="t"><b lang={getTargetLang()}>{d.ro}</b><span class="muted">{t('skinsLoot.ligne', { fr: d.fr, nom: OBJETS[d.objet].nom, n: SKIN_USES })}</span></span>
      <button class="tog" class:on aria-pressed={on} onclick={() => toggle(d.id)}>{on ? t('skinsLoot.applique') : t('skinsLoot.plusTard')}</button>
    </div>
  {/each}
  <p class="muted note">{t('skinsLoot.note')}</p>
</div>

<style>
  .list { display: flex; flex-direction: column; gap: 8px; width: 100%; animation: up .45s cubic-bezier(.2, 1.2, .4, 1) both; }
  .it { display: flex; align-items: center; gap: 12px; background: var(--surface); border-radius: 14px; padding: 10px 12px; text-align: left; }
  .it.on { background: color-mix(in srgb, var(--ocre) 14%, var(--surface)); box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--ocre) 60%, transparent); }
  .ico { position: relative; width: 46px; height: 46px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .mini { position: absolute; right: -4px; bottom: -4px; background: var(--bg); border-radius: 5px; padding: 1px; }
  .px { image-rendering: pixelated; }
  .t { display: flex; flex-direction: column; gap: 1px; min-width: 0; flex: 1; }
  .t b { font-size: 15px; }
  .muted { font-size: 13px; line-height: 1.3; color: var(--text-2); }
  .note { margin: 2px 0 0; text-align: center; }
  .tog { flex: none; min-height: 40px; padding: 0 12px; border-radius: 10px; border: 0; background: var(--surface-2); color: var(--text); font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }
  .tog.on { background: var(--ocre); color: #24160f; }
  @keyframes up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .list { animation: none; } }
  :global(.reduce-motion) .list { animation: none; }
</style>
