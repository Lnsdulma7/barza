<script lang="ts">
  // Carte violette de l'accueil : session personnalisée, puis, après la date, « Alors, cet examen ? ».
  import { t } from '../../i18n'
  import { localeOf } from '../../i18n/helpers'
  import { saveExam, type ExamContext } from '../../db/examen-data'
  import { daysLeft, stepsDone, type ExamPhase, type ExamState, type ExamStep } from '../../engine/examen'
  import { dayKey } from '../../engine/xp'
  import { go } from '../router.svelte'
  import { draft, resetDraft } from './draft.svelte'
  import Sheet from './Sheet.svelte'

  let { ctx, state: exam, phase }: { ctx: ExamContext; state: ExamState; phase: ExamPhase } = $props()

  const today = dayKey(new Date())
  let titre = $derived(exam.subjects.map((id) => ctx.subjects.find((s) => s.id === id)?.title ?? id).join(' + '))
  let days = $derived(daysLeft(exam.date, today))
  let done = $derived(stepsDone(exam, today))
  let finished = $derived(done.includes('defi'))
  const STEPS: ExamStep[] = ['notions', 'exercices', 'defi']
  let current = $derived(STEPS.find((st) => !done.includes(st)))
  let sheet = $state<'menu' | 'stop'>()
  let jour = $derived(new Date(`${exam.date}T12:00`).toLocaleDateString(localeOf(), { day: 'numeric', month: 'long' }))

  /** Reprend les choix en cours, pour changer la date ou le sujet. */
  function edit(step: 'date' | 'sujet') {
    resetDraft()
    Object.assign(draft, { subjects: [...exam.subjects], level: exam.level, levels: { ...exam.levels }, date: days >= 0 ? exam.date : '' })
    sheet = undefined
    // Plusieurs sujets : on en retire ou en ajoute depuis leur liste, sans perdre les autres.
    go('accueil', step === 'sujet' && exam.subjects.length > 1 ? 'examen/notions' : `examen/${step}`)
  }
  const end = () => { sheet = undefined; void saveExam(undefined) }
</script>

{#if phase === 'actif'}
  <!-- Maquette 5 : même forme que la session rouge (flèche blanche, trois puces), en violet. -->
  <button class="carte seance" onclick={() => go('accueil', 'examen/session')}>
    <span class="sur">{t('examen.carte.surtitre')}</span>
    <span class="titre">{titre}</span>
    <span class="quand">{days === 0 ? t('examen.carte.aujourdhui') : days === 1 ? t('examen.carte.demain') : t('examen.carte.jours', { n: days })} · {finished ? t('examen.carte.faite') : '≈ 10 min'}</span>
    <span class="fleche" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h15M13 6l6 6-6 6"/></svg></span>
    <span class="puces">
      {#each STEPS as st}
        <span class:on={st === current}>{done.includes(st) ? '✓ ' : ''}{st === 'defi' && days <= 1 ? t('examen.carte.blanc') : t(`examen.carte.${st}`)}</span>
      {/each}
    </span>
  </button>
  <button class="link" onclick={() => (sheet = 'menu')}>{t('examen.carte.modifier')}</button>
{:else}
  <div class="carte">
    <div class="hd"><span class="sur">{titre} · {jour}</span><button class="x" aria-label={t('examen.fermer')} onclick={end}>×</button></div>
    <h2>{t('examen.apres.carte')}</h2>
    <button class="rep" onclick={end}><b>{t('examen.apres.bien')}</b><small>{t('examen.apres.bienSous')}</small></button>
    <button class="rep" onclick={end}><b>{t('examen.apres.rate')}</b><small>{t('examen.apres.rateSous')}</small></button>
    <button class="rep" onclick={() => edit('date')}><b>{t('examen.apres.repousse')}</b><small>{t('examen.apres.repousseSous')}</small></button>
  </div>
{/if}

{#if sheet}
  <Sheet title={t('examen.modifier.titre')} onclose={() => (sheet = undefined)}>
    {#if sheet === 'menu'}
      <button class="btn secondary block" onclick={() => edit('date')}>{t('examen.modifier.date')}</button>
      <button class="btn secondary block" onclick={() => edit('sujet')}>{t('examen.modifier.sujet')}</button>
      <button class="btn secondary block" onclick={() => (sheet = 'stop')}>{t('examen.modifier.arreter')}</button>
    {:else}
      <p class="muted">{t('examen.modifier.confirmer')}</p>
      <button class="btn block" onclick={end}>{t('examen.modifier.oui')}</button>
      <button class="btn secondary block" onclick={() => (sheet = undefined)}>{t('examen.modifier.non')}</button>
    {/if}
  </Sheet>
{/if}

<style>
  .carte { margin-top: 10px; padding: 18px; border-radius: 26px; background: var(--exam); color: var(--exam-on); display: flex; flex-direction: column; gap: 10px; }
  .sur { font-size: 12px; font-weight: 800; letter-spacing: .05em; text-transform: uppercase; opacity: .9; }
  h2 { margin: 0; font-size: 26px; font-weight: 700; }
  .seance { position: relative; width: 100%; text-align: left; border: 0; font: inherit; cursor: pointer; gap: 4px; padding: 14px 18px; border-radius: 22px; box-shadow: 0 4px 0 var(--exam-ombre); -webkit-tap-highlight-color: transparent; }
  .seance:active { transform: translateY(3px); box-shadow: none; }
  .titre { font-family: var(--font-title); font-size: 24px; font-weight: 700; line-height: 1.15; padding-right: 56px; }
  .quand { font-size: 14px; font-weight: 600; opacity: .9; padding-right: 56px; }
  .fleche { position: absolute; right: 16px; top: 28px; width: 44px; height: 44px; border-radius: 999px; background: #fff; color: #4a2a86; display: grid; place-items: center; }
  .puces { display: flex; gap: 6px; margin-top: 8px; }
  .puces > span { flex: 1; text-align: center; white-space: nowrap; font-size: 12px; font-weight: 700; background: rgba(255, 255, 255, .15); border-radius: 10px; padding: 6px 4px; }
  .puces > span.on { background: #fff; color: #4a2a86; }
  .link { min-height: 48px; margin-bottom: -10px; border: 0; background: none; color: var(--text-2); font: inherit; font-size: 14px; text-decoration: underline; cursor: pointer; }
  .hd { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .x { width: 48px; height: 48px; margin: -10px -10px -10px 0; flex: none; border: 0; background: none; color: var(--exam-on); font-size: 26px; cursor: pointer; }
  .rep { min-height: 56px; display: flex; flex-direction: column; gap: 2px; text-align: left; padding: 10px 16px; border-radius: 16px; border: 0; background: #fff; color: #2a1d16; font: inherit; cursor: pointer; }
  .rep small { font-size: 13px; color: #6a5444; }
</style>
