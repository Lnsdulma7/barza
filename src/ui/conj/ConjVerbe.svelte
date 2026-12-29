<script lang="ts">
  // C2 · Fiche verbe : tous les temps, audio, alternances surlignées. Maquette validée le 2026-12-09.
  import { t } from '../../i18n'
  import { liveQuery } from 'dexie'
  import { loadConjContext } from '../../db/conj-data'
  import { alternanceTexte, groupLabel, slots, TENSE_BY_ID, TENSES, tensesOf, type TenseId } from '../../engine/conj'
  import { highlightAlternation } from '../../engine/conj-display'
  import { isMastered } from '../../engine/skills'
  import { conjSkillId } from '../../engine/conj'
  import { go } from '../router.svelte'
  import { canSpeak, speakTarget } from '../speech'
  import { conjSession } from './state.svelte'
  import './conj.css'

  let { verbId }: { verbId: string } = $props()
  const ctx = liveQuery(() => loadConjContext())
  let verb = $derived($ctx?.byId.get(verbId))
  let tense = $state<TenseId>('prezent')
  let cells = $derived(verb ? slots(verb, tense) : [])
  let ref = $derived(verb ? (slots(verb, 'prezent')[3]?.expected ?? verb.inf.slice(2)) : '')
  let others = $derived(verb && tense === 'viitor'
    ? [0, 1, 2, 3, 4, 5].map((i) => [(verb!.forms.viitorO as string[])?.[i], (verb!.forms.viitorAm as string[])?.[i]].filter(Boolean).join(' · '))
    : [])

  function train() {
    if (!verb || !$ctx) return
    const rest = tensesOf(verb).filter((tn) => tn !== tense && !isMastered($ctx!.skills.get(conjSkillId(verb!.id, tn))))
    const pairs = [tense, ...rest].slice(0, 3).map((tn) => ({ verbId: verb!.id, tense: tn }))
    conjSession.current = { mode: 'tableau', title: verb.inf, verbIds: [verb.id], tenses: pairs.map((p) => p.tense), length: pairs.length, pairs }
    go('apprendre', 'conjugaisons/session')
  }
</script>

<section>
  <div class="cj-back">
    <button class="cj-icon" aria-label={t('conj.retour')} onclick={() => history.back()}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>
    </button>
    <div><span class="cj-sub">{t('conj.verbe.sous')}</span><h1 lang="ro">{verb?.inf ?? '…'}</h1></div>
  </div>

  {#if $ctx && !verb}
    <p class="muted">{t('conj.verbe.disparu')}</p>
  {:else if verb}
    <div class="info">
      <div class="line"><span class="fr">{verb.fr}</span><span class="muted small">{groupLabel(verb)}</span>
        <span class="grow"></span>
        {#if canSpeak()}
          <button class="cj-listen" aria-label={t('conj.verbe.ecouterTableau')} onclick={() => speakTarget(cells.map((c) => c.expected).join(', '))}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>
          </button>
        {/if}
      </div>
      <span class="muted small">{t('conj.verbe.participe')} <b lang="ro">{verb.forms.participiu}</b> · {t('conj.verbe.gerondif')} <b lang="ro">{verb.forms.gerunziu}</b></span>
    </div>

    <div class="tabs" role="tablist" aria-label={t('conj.temps.label')}>
      {#each TENSES.filter((tn) => tensesOf(verb!).includes(tn.id)) as tn}
        <button class="cj-chip" role="tab" aria-selected={tense === tn.id} onclick={() => (tense = tn.id)}>{tn.short}</button>
      {/each}
    </div>

    <div class="cj-card" role="tabpanel" aria-label={TENSE_BY_ID[tense].label}>
      {#each cells as c, i}
        {#if i}<div class="cj-sep"></div>{/if}
        <div class="cell">
          <span class="person">{c.person}</span>
          <span class="forms">
            <span lang="ro" class="form">
              {#each highlightAlternation(c.expected, ref, !!verb.alternations?.length && ['prezent', 'conjunctiv', 'imperativ'].includes(tense)) as part}
                {#if part.mark}<mark class="cj-alt">{part.text}</mark>{:else}{part.text}{/if}
              {/each}
            </span>
            {#if others[i]}<span lang="ro" class="muted small">{others[i]}</span>{/if}
            {#if c.accepted.length > 1 && tense !== 'viitor'}<span lang="ro" class="muted small">{t('conj.verbe.aussi', { formes: c.accepted.slice(1).join(', ') })}</span>{/if}
          </span>
        </div>
      {/each}
    </div>

    {#if verb.alternations?.length}
      <div class="note">
        <span class="nt">{t('conj.verbe.alternances')}</span>
        {#each verb.alternations as a}<span lang="ro" class="small14">{alternanceTexte(a)}</span>{/each}
      </div>
    {/if}
    {#if verb.review?.status && verb.review.status !== 'ok'}
      <p class="muted small doubt">{t('conj.verbe.aVerifier', { note: verb.review.note ?? '' })}</p>
    {/if}

    <button class="btn block cj-big cta" onclick={train}>{t('conj.verbe.sEntrainer', { inf: verb.inf })}</button>
  {/if}
</section>

<style>
  .info { display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px; }
  .line { display: flex; align-items: center; gap: 10px; }
  .fr { font-size: 17px; font-weight: 600; }
  .grow { flex: 1; }
  .small { font-size: 13px; }
  .small14 { font-size: 14px; }
  .tabs { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 12px; scrollbar-width: none; }
  .tabs .cj-chip { flex: none; }
  .cell { display: flex; align-items: center; padding: 6px 14px; min-height: 46px; }
  .person { width: 96px; flex: none; font-size: 14px; color: var(--text-2); }
  .forms { display: flex; flex-direction: column; }
  .form { font-size: 18px; font-weight: 600; }
  .note { margin-top: 12px; padding: 12px 14px; background: var(--surface-2); border-radius: 10px; display: flex; flex-direction: column; gap: 4px; }
  .nt { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .doubt { margin-top: 8px; }
  .cta { margin-top: 16px; }
</style>
