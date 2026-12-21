<script lang="ts">
  // F4 · Mes records (lot 16, VALIDÉ) : chaque record devient le fantôme de ce type d'exercice.
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import type { MessageKey } from '../../i18n'
  import { onMount } from 'svelte'
  import { loadRecords, type RecordRow } from '../../db/fantome-data'
  import { loadConjSettings } from '../../db/conj-data'
  import SubHead from '../progress/SubHead.svelte'
  import Fantome from './Fantome.svelte'

  let rows = $state<RecordRow[] | undefined>()
  let sprint = $state(0)
  onMount(async () => {
    rows = await loadRecords()
    sprint = ((await loadConjSettings('sprintRecord', { best: 0 })) as { best: number }).best ?? 0
  })
  const fmt = (d: Date) => d.toLocaleDateString(localeOf(), { day: 'numeric', month: 'short' })
</script>

<section class="rec">
  <SubHead over={t('voyage.profil')} title={t('records.titre')} />
  <p class="muted s14">{t('records.intro')}</p>
  {#if rows}
    {#each ['quiz', 'grammaire', 'conjugaison'] as k}
      {@const r = rows.find((x) => x.kind === k)}
      <div class="card row" class:off={!r}>
        <span class="ico"><Fantome taille={30} /></span>
        <span class="grow"><b>{t(`records.${k}` as MessageKey)}</b><span class="muted s12">{r ? t('records.le', { date: fmt(r.at), n: r.n }) : t('records.aucun')}</span></span>
        {#if r}<b class="score">{r.score}</b>{/if}
      </div>
    {/each}
    <div class="card row" class:off={!sprint}>
      <span class="ico"><Fantome taille={30} /></span>
      <span class="grow"><b>{t('records.sprint')}</b><span class="muted s12">{sprint ? t('records.sprintSous') : t('records.aucun')}</span></span>
      {#if sprint}<b class="score">{sprint}</b>{/if}
    </div>
  {/if}
</section>

<style>
  .rec { display: flex; flex-direction: column; gap: 8px; }
  .s14 { font-size: 14px; line-height: 1.45; margin: 4px 0; }
  .s12 { font-size: 12px; }
  .row { display: flex; gap: 12px; align-items: center; padding: 12px 14px; }
  .row.off { opacity: .55; }
  .ico { width: 44px; height: 44px; flex: none; display: grid; place-items: center; background: #232a30; border-radius: 10px; }
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .grow b { font-size: 15px; }
  .score { font-family: var(--font-title); font-size: 24px; color: #c9d6e0; }
</style>
