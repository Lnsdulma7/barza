<script lang="ts">
  // M3 · Journal d'erreurs (maquette validée le 2026-12-09) : erreurs des quiz regroupées par point,
  // avec « S'entraîner dessus » (quiz ciblé sur les mots du point).
  import { t } from '../../i18n'
  import { periodOptions } from '../../i18n/helpers'
  import { liveQuery } from 'dexie'
  import { loadProgressContext } from '../../db/progress-data'
  import { groupErrors, periodStart, type ErrorGroup, type Period } from '../../engine/progress'
  import { practice } from '../practice.svelte'
  import { conjSession } from '../conj/state.svelte'
  import type { TenseId } from '../../engine/conj'
  import { go } from '../router.svelte'
  import Segmented from '../progress/Segmented.svelte'
  import SubHead from '../progress/SubHead.svelte'

  const ctx = liveQuery(() => loadProgressContext())
  let period = $state<Period>('30j')

  let groups = $derived($ctx ? groupErrors($ctx.attempts, $ctx.items, periodStart(period, new Date()), $ctx.verbs, $ctx.grammar) : null)

  function train(g: ErrorGroup) {
    if (g.lessonId) return go('apprendre', `grammaire/exercices/${encodeURIComponent(g.lessonId)}`)
    if (g.id.startsWith('conj:')) {
      // Tableaux des verbes ratés à ce temps (au plus 10).
      const tense = g.id.slice(5) as TenseId
      const verbIds = g.itemIds.slice(0, 10)
      conjSession.current = { mode: 'tableau', title: g.label, verbIds, tenses: [tense], length: verbIds.length, pairs: verbIds.map((verbId) => ({ verbId, tense })) }
      return go('apprendre', 'conjugaisons/session')
    }
    practice.current = { title: g.label, itemIds: [...g.itemIds], kinds: [...g.kinds] }
    go('reviser', 'quiz')
  }
</script>

<section>
  <SubHead title={t('erreurs.titre')} subtitle={t('erreurs.sous')} />
  <Segmented options={periodOptions()} bind:value={period} label={t('erreurs.periode')} />

  {#if groups && groups.length === 0}
    <div class="card empty">
      <p>{t('erreurs.aucune')}</p>
      <p class="muted small13">{t('erreurs.aucuneAide')}</p>
    </div>
  {:else if groups}
    {#each groups as g (g.id)}
      <div class="card grp">
        <div class="row">
          <span class="title">{g.label}</span>
          <span class="count">{t('erreurs.nombre', { n: g.count })}</span>
        </div>
        {#each g.examples as ex}
          <span lang="ro" class="ex"><s>{ex.wrong}</s> → <span class="right">{ex.right}</span></span>
        {/each}
        <button class="train" onclick={() => train(g)}>{t('erreurs.sEntrainer')}</button>
      </div>
    {/each}
  {/if}

  <p class="muted foot">
    {t('erreurs.pied')}
  </p>
</section>

<style>
  section { display: grid; gap: 10px; }
  .grp { display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; }
  .title { font-size: 15px; font-weight: 600; }
  .count { font-size: 12px; font-weight: 700; color: var(--accent); white-space: nowrap; }
  .ex { font-size: 13px; color: var(--text-2); }
  .right { color: var(--text); }
  .train {
    align-self: flex-start; min-height: 44px; padding: 0 14px; background: var(--surface-2); color: var(--text);
    border: 0; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .empty p { margin: 0 0 6px; }
  .small13 { font-size: 13px; line-height: 1.45; }
  .foot { font-size: 12px; line-height: 1.4; margin: 4px 0 0; }
</style>
