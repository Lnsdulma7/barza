<script lang="ts">
  import { getTargetLang } from '../../engine/langs'
  import { placementFor } from '../../engine/placement'
  // M2 · Objectifs CECR « je peux… » (maquette validée le 2026-12-09).
  // L'app coche quand un critère mesurable est atteint ; Léo coche ou décoche toujours lui-même.
  import { liveQuery } from 'dexie'
  import { onMount } from 'svelte'
  import { CANDO_GOALS, loadProgressContext, syncCanDo, toggleCanDo } from '../../db/progress-data'
  import {
    isChecked, levelProgress, SKILL_ORDER, themeMasteryIndex, type CanDoGoal,
  } from '../../engine/progress'
  import { themeLabel } from '../../engine/quiz'
  import { tx } from '../../engine/langs'
  import { t } from '../../i18n'
  import Segmented from '../progress/Segmented.svelte'
  import SubHead from '../progress/SubHead.svelte'

  type Level = CanDoGoal['level']
  const ctx = liveQuery(() => loadProgressContext())
  onMount(() => { syncCanDo() })

  let level = $state<Level>('B1')
  let picked = false
  $effect(() => {
    // Onglet de départ : le niveau estimé par le test de positionnement.
    const l = placementFor($ctx?.profile, getTargetLang())?.level?.slice(0, 2)
    if (!picked && $ctx) {
      picked = true
      if (l === 'B2' || l === 'C1') level = l
    }
  })

  let tabs = $derived(
    (['B1', 'B2', 'C1'] as Level[]).map((l) => {
      const p = $ctx ? levelProgress(CANDO_GOALS, $ctx.canDo, l) : { done: 0, total: 0 }
      return { id: l, label: `${l} · ${p.done}/${p.total}` }
    }),
  )

  let groups = $derived(
    SKILL_ORDER.map((skill) => ({ skill, goals: CANDO_GOALS.filter((g) => g.level === level && g.skill === skill) })).filter((g) => g.goals.length),
  )

  /** Un seul index pour tous les objectifs affichés (sinon chaque ligne relit tous les mots et toutes les cartes). */
  let maitrise = $derived($ctx ? themeMasteryIndex($ctx.items, $ctx.cards, new Date()) : undefined)
  function note(g: CanDoGoal): string {
    const s = $ctx?.canDo.get(g.id)
    if (isChecked(s)) {
      if (s!.by !== 'app') return t('cecr.cochePar')
      return `${t('cecr.validePar')}${g.auto ? ` · ${t('cecr.critere', { pct: Math.round(g.auto.ratio * 100), theme: themeLabel(g.auto.theme) })}` : ''}`
    }
    if (g.auto && $ctx && !s) {
      const now = Math.round(maitrise!.mastery(g.auto.theme) * 100)
      return t('cecr.autoCoche', { ratio: Math.round(g.auto.ratio * 100), theme: themeLabel(g.auto.theme), now })
    }
    return ''
  }
</script>

<section>
  <SubHead title={t('cecr.titre')} subtitle={t('cecr.sousTitre')} />
  <Segmented options={tabs} bind:value={level} label={t('cecr.niveau')} />

  {#if $ctx}
    <div class="card list">
      {#each groups as grp (grp.skill)}
        <h2 class="label">{t(`competences.${grp.skill}`)}</h2>
        {#each grp.goals as g (g.id)}
          {@const on = isChecked($ctx.canDo.get(g.id))}
          {@const n = note(g)}
          <label class="goal sq-row">
            <input type="checkbox" class="sq" checked={on} onchange={() => toggleCanDo(g.id)} />
            <span class="txt">
              <span>{tx(g.text)}</span>
              {#if n}<span class="muted note">{n}</span>{/if}
            </span>
          </label>
        {/each}
      {/each}
    </div>
  {/if}

  <p class="muted foot">
    {t('cecr.pied')}
  </p>
</section>

<style>
  section { display: grid; gap: 14px; }
  .list { display: flex; flex-direction: column; padding: 4px 0; }
  .label {
    margin: 0; padding: 12px 14px 4px; font-family: var(--font-text);
    font-size: 13px; font-weight: 700; color: var(--text-2);
  }
  .goal { display: flex; gap: 12px; padding: 10px 14px; align-items: flex-start; cursor: pointer; position: relative; min-height: 44px; border: 2px solid transparent; border-radius: 16px; }
  .goal .sq { margin-top: 2px; }
  .txt { display: flex; flex-direction: column; gap: 2px; font-size: 14px; line-height: 1.4; }
  .note { font-size: 11px; }
  .foot { font-size: 12px; line-height: 1.4; margin: 0; }
</style>
