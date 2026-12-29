<script lang="ts">
  // C3 · Fiche temps ou mode : formation, emplois, exemples. Maquette validée le 2026-12-09.
  import { t } from '../../i18n'
  import { glossData } from '../../engine/gloss'
  import fichesFile from '../../../content/conjugaisons/fiches-temps.json'
  import { liveQuery } from 'dexie'
  import { tx, type Localized } from '../../engine/langs'
  import type { LessonScene, LessonStep } from '../../engine/content-types'
  import LeconBlocs from '../LeconBlocs.svelte'
  import { loadConjContext } from '../../db/conj-data'
  import { pickTables, TENSE_BY_ID, TENSES, type TenseId } from '../../engine/conj'
  import { seededRng } from '../../engine/quiz'
  import { go, replace } from '../router.svelte'
  import { canSpeak, speakTarget } from '../speech'
  import { conjSession } from './state.svelte'
  import './conj.css'

  /** formation/emplois (HTML) : ancienne fiche, affichée seulement si la version pas à pas manque. */
  interface Fiche {
    badges: (Localized | string)[]
    formation: Localized
    emplois: Localized
    exemples: { ro: string; fr: string }[]
    idee?: Localized
    scene?: LessonScene
    etapes?: LessonStep[]
    retenir?: Localized
  }
  const FICHES = glossData(fichesFile).fiches as Record<TenseId, Fiche>

  let { tense }: { tense: string } = $props()
  let tid = $derived((tense in TENSE_BY_ID ? tense : 'prezent') as TenseId)
  let fiche = $derived(FICHES[tid])
  const ctx = liveQuery(() => loadConjContext())

  function train() {
    const c = $ctx
    if (!c) return
    const pairs = pickTables({ verbs: c.verbs, tenses: [tid], count: 5, skills: c.skills, now: new Date(), rng: seededRng(Date.now()) })
    conjSession.current = { mode: 'tableau', title: TENSE_BY_ID[tid].label, verbIds: [], tenses: [tid], length: pairs.length, pairs }
    go('apprendre', 'conjugaisons/session')
  }
</script>

<section>
  <div class="cj-back">
    <button class="cj-icon" aria-label={t('conj.retour')} onclick={() => go('apprendre', 'conjugaisons')}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <div><span class="cj-sub">{t('conj.temps.sous')}</span><h1>{TENSE_BY_ID[tid].label}</h1></div>
  </div>

  <div class="tabs" role="tablist" aria-label={t('conj.temps.label')}>
    {#each TENSES as x}
      <button class="cj-chip" role="tab" aria-selected={x.id === tid} onclick={() => replace('apprendre', `conjugaisons/temps/${x.id}`)}>{x.short}</button>
    {/each}
  </div>

  <div class="badges">{#each fiche.badges as b, i}<span class="cj-badge" class:ocre={i === 0}>{tx(b)}</span>{/each}</div>

  {#if fiche.etapes?.length}
    <div class="sec">
      <LeconBlocs idea={fiche.idee} scene={fiche.scene} steps={fiche.etapes} recap={fiche.retenir} />
    </div>
  {:else}
    <div class="sec">
      <span class="cj-label">{t('conj.temps.formation')}</span>
      <p>{@html tx(fiche.formation)}</p>
    </div>
    <div class="sec">
      <span class="cj-label">{t('conj.temps.emplois')}</span>
      <p>{@html tx(fiche.emplois)}</p>
    </div>
  {/if}
  <div class="sec">
    <span class="cj-label">{t('conj.temps.autresExemples')}</span>
    {#each fiche.exemples as ex}
      <div class="ex">
        <span class="grow"><span lang="ro" class="ro">{ex.ro}</span><span class="muted fr">{ex.fr}</span></span>
        {#if canSpeak()}
          <button class="cj-listen" aria-label={t('conj.ecouter')} onclick={() => speakTarget(ex.ro)}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
          </button>
        {/if}
      </div>
    {/each}
  </div>

  <button class="btn block cj-big braise" onclick={train}>{t('conj.temps.sEntrainer', { temps: TENSE_BY_ID[tid].label.toLowerCase() })}</button>
</section>

<style>
  .tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 12px; scrollbar-width: none; }
  .tabs .cj-chip { flex: none; }
  .badges { display: flex; gap: 6px; margin-bottom: 12px; }
  .sec { display: flex; flex-direction: column; gap: 6px; margin-bottom: 14px; }
  .sec p { margin: 0; font-size: 15px; line-height: 1.55; }
  .ex { display: flex; align-items: center; gap: 10px; }
  .grow { flex: 1; display: flex; flex-direction: column; }
  .ro { font-size: 15px; font-weight: 600; }
  .fr { font-size: 13px; }
</style>
