<script lang="ts">
  // F4 · Mes records (lot 16, VALIDÉ) : chaque record devient le fantôme de ce type d'exercice.
  import { onMount } from 'svelte'
  import { loadRecords, type RecordRow } from '../../db/fantome-data'
  import { loadConjSettings } from '../../db/conj-data'
  import type { SessionKind } from '../../db/lei-data'
  import SubHead from '../progress/SubHead.svelte'
  import Fantome from './Fantome.svelte'

  const NAMES: Partial<Record<SessionKind, string>> = { quiz: 'Quiz', grammaire: 'Leçons et rappels de grammaire', conjugaison: 'Conjugaisons' }
  let rows = $state<RecordRow[] | undefined>()
  let sprint = $state(0)
  onMount(async () => {
    rows = await loadRecords()
    sprint = ((await loadConjSettings('sprintRecord', { best: 0 })) as { best: number }).best ?? 0
  })
  const fmt = (d: Date) => d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
</script>

<section class="rec">
  <SubHead over="Profil" title="Mes records" />
  <p class="muted s14">Chaque record devient ton fantôme sur ce type d’exercice (8 questions ou plus). Les révisions n’ont pas de fantôme : pas de chrono.</p>
  {#if rows}
    {#each ['quiz', 'grammaire', 'conjugaison'] as k}
      {@const r = rows.find((x) => x.kind === k)}
      <div class="card row" class:off={!r}>
        <span class="ico"><Fantome taille={30} /></span>
        <span class="grow"><b>{NAMES[k as SessionKind]}</b><span class="muted s12">{r ? `le ${fmt(r.at)} · ${r.n} questions` : 'Pas encore de record'}</span></span>
        {#if r}<b class="score">{r.score}</b>{/if}
      </div>
    {/each}
    <div class="card row" class:off={!sprint}>
      <span class="ico"><Fantome taille={30} /></span>
      <span class="grow"><b>Sprint de conjugaison</b><span class="muted s12">{sprint ? 'bonnes réponses en 60 s' : 'Pas encore de record'}</span></span>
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
