<script lang="ts">
  // Assistant « Préparer mon examen » : entrée, sujet, notions, niveau (un par sujet), test, date. Une entrée d'historique par étape.
  import { t } from '../../i18n'
  import { examLive, loadExam, type ExamContext } from '../../db/examen-data'
  import { MAX_SUBJECTS } from '../../engine/examen'
  import { examensPlusOuverts } from '../../engine/offre'
  import { onMount } from 'svelte'
  import { go, replace } from '../router.svelte'
  import { draft, resetDraft } from './draft.svelte'
  import CapIcon from './CapIcon.svelte'
  import Sheet from './Sheet.svelte'
  import SubjectStep from './SubjectStep.svelte'
  import NotionsStep from './NotionsStep.svelte'
  import LevelStep from './LevelStep.svelte'
  import TestStep from './TestStep.svelte'
  import DateStep from './DateStep.svelte'

  let { step: path }: { step: string } = $props()
  // « niveau/2 » : le niveau du 3e sujet choisi.
  let step = $derived(path.split('/')[0])
  let index = $derived(Number(path.split('/')[1]) || 0)

  const live = examLive()
  let first = $state<ExamContext>()
  let ctx = $derived<ExamContext | undefined>($live ?? first)
  onMount(() => void loadExam().then((c) => (first = c)))
  let chosen = $derived(draft.subjects.map((id) => ctx?.subjects.find((s) => s.id === id)).filter((s) => !!s))
  let confirm = $state(false)
  let title = $state<HTMLElement>()

  // Étape ouverte sans choix (rechargement, retour après « C'est parti ») : on revient à l'accueil.
  // De même pour l'entrée et le choix du sujet quand une préparation est déjà en cours.
  $effect(() => { if (ctx && !chosen.length && ((step !== '' && step !== 'sujet') || ctx.state)) replace('accueil') })
  // Ajouter un sujet : avec Plus, et tant qu'il reste de la place.
  $effect(() => { if (step === 'ajout' && (!examensPlusOuverts() || chosen.length >= MAX_SUBJECTS)) replace('accueil', 'examen/notions') })
  $effect(() => { void step; confirm = false; title?.focus() })

  let progress = $derived(step === 'sujet' ? 1 : step === 'date' ? 3 : 2)
  const leave = () => { resetDraft(); go('accueil') }
  const close = () => { if (draft.subjects.length) confirm = true; else leave() }
</script>

<section class="wiz">
  <div class="top">
    <button class="icon" aria-label={t('examen.retour')} onclick={() => history.back()}>‹</button>
    {#if step}
      <div class="bar" role="img" aria-label={t('examen.etape', { n: progress })}>
        {#each [1, 2, 3] as n}<span class:on={n <= progress}></span>{/each}
      </div>
    {:else}<span class="grow"></span>{/if}
    <button class="icon" aria-label={t('examen.fermer')} onclick={close}>×</button>
  </div>
  <span class="focus" tabindex="-1" bind:this={title}></span>

  {#if !ctx}
    <span></span>
  {:else if !step}
    <div class="hero"><CapIcon size={64} bolt /><h1>{t('examen.titre')}</h1><p>{t('examen.accroche')}</p></div>
    {#each ['sujet', 'date', 'defi'] as const as k}
      <div class="card row"><b>{t(`examen.entree.${k}`)}</b><span class="muted">{t(`examen.entree.${k}Sous`)}</span></div>
    {/each}
    <p class="muted small">{t('examen.entree.pause')}</p>
    <div class="grow"></div>
    <button class="exam-cta" onclick={() => { resetDraft(); go('accueil', 'examen/sujet') }}>{t('examen.commencer')}</button>
  {:else if step === 'sujet'}
    <SubjectStep subjects={ctx.subjects} />
  {:else if step === 'ajout' && chosen.length}
    <SubjectStep subjects={ctx.subjects} ajout />
  {:else if step === 'notions' && chosen.length}
    <NotionsStep subjects={chosen} disponibles={ctx.subjects.length} />
  {:else if step === 'niveau' && chosen.length}
    {#key index}<LevelStep subjects={chosen} {index} />{/key}
  {:else if step === 'test' && chosen.length}
    {#key index}<TestStep subjects={chosen} {index} idx={ctx.idx} />{/key}
  {:else if step === 'date' && chosen.length}
    <DateStep previous={ctx.state} />
  {/if}
</section>

{#if confirm}
  <Sheet title={t('gramSession.quitter.titre')} onclose={() => (confirm = false)}>
    <button class="btn block big" onclick={() => (confirm = false)}>{t('commun.continuer')}</button>
    <button class="btn secondary block" onclick={leave}>{t('commun.quitter')}</button>
  </Sheet>
{/if}

<style>
  .wiz { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 40px); }
  .top { display: flex; align-items: center; gap: 12px; }
  .icon { width: 48px; height: 48px; flex: none; border: 0; background: none; color: var(--text); font-size: 28px; cursor: pointer; }
  .bar { flex: 1; display: flex; gap: 6px; }
  .bar span { flex: 1; height: 8px; border-radius: 999px; background: var(--surface-2); }
  .bar span.on { background: var(--exam); }
  .focus { position: absolute; width: 0; height: 0; outline: none; }
  .grow { flex: 1; }
  .hero { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding: 22px 18px; border-radius: 26px; background: var(--exam); color: var(--exam-on); }
  .hero h1 { margin: 0; }
  .hero p { margin: 0; font-size: 15px; opacity: .9; }
  .row { display: flex; flex-direction: column; gap: 2px; }
  .small { font-size: 14px; margin: 0; }

  /* Styles communs aux étapes. */
  .wiz :global(.exam-cta) { position: sticky; bottom: 0; width: 100%; min-height: 58px; flex: none; border: 0; border-radius: 999px; background: var(--exam); color: var(--exam-on); font: inherit; font-size: 18px; font-weight: 800; cursor: pointer; box-shadow: 0 4px 0 var(--exam-ombre); }
  .wiz :global(.exam-cta:disabled) { background: var(--surface-2); color: color-mix(in srgb, var(--text-2) 70%, var(--surface-2)); box-shadow: none; cursor: default; }
  .wiz :global(.opt) { display: flex; flex-direction: column; gap: 4px; min-height: 56px; justify-content: center; text-align: left; padding: 12px 16px; border-radius: 18px; border: 2px solid var(--line); background: var(--surface); color: var(--text); font: inherit; cursor: pointer; }
  .wiz :global(.opt[aria-checked='true']) { background: color-mix(in srgb, var(--exam) 12%, var(--surface)); border-color: var(--exam); box-shadow: inset 0 0 0 1px var(--exam); }
  .wiz :global(.opt small) { font-size: 13px; color: var(--text-2); }
</style>
