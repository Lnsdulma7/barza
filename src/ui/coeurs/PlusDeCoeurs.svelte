<script lang="ts">
  // H2 · Plus de cœurs, H3 · quiz de récupération, H4 · cœurs regagnés, H5 · pause (maquettes du lot 11).
  // Règles VALIDÉES par Léo : 5 questions, 1 faute permise, +2 cœurs, un seul essai par jour (v3) ; ensuite pause
  // jusqu'à la recharge (+1 toutes les 4 h, 2 h avec Plus), les révisions restant ouvertes. Cigogne triste ici (demande de Léo).
  import { t } from '../../i18n'
  import Consigne from '../Consigne.svelte'
  import Cigogne from '../Cigogne.svelte'
  import CoeursLigne from './CoeursLigne.svelte'
  import { heartsLive, hhmm } from './store'
  import { buildRecovery, finishRecovery, recordRecoveryAnswer, type RecoveryQuestion } from '../../db/hearts-data'
  import { loadReviewContext } from '../../db/review-data'
  import { grade, type Verdict } from '../../engine/quiz'
  import { MINIGAME_GAIN, minigameAvailable, RECOVERY_FAULTS, RECOVERY_GAIN, RECOVERY_QUESTIONS, RECOVERY_TRIES, regles } from '../../engine/hearts'
  import { gameFor } from '../../engine/minijeu'
  import { silentLive } from '../silent'
  import { routeOf } from '../../engine/coeur-pages'
  import { dayKey } from '../../engine/xp'
  import { go } from '../router.svelte'
  import { answerFeedback, feedback } from '../sfx'
  import { verdictTitle, type Title } from '../../engine/praise'
  import { drink } from '../../db/objets-data'
  import { absorb } from '../objets/absorb'
  import { count, PLUME_GAIN } from '../../engine/objets'
  import { inventoryLive } from '../objets/session.svelte'
  import { look } from '../skins/store'
  import { eclatPourTon } from '../../engine/verdict-fx'
  import { eclatVerdict } from '../fx/verdict'

  let { question, nom = 'quiz', keep = true, onresume, onquit }: {
    /** Numéro de la question où l'on s'est arrêté. */
    question: number
    /** Nom de l'exercice : « Ton quiz est gardé… », « Ta leçon… ». */
    nom?: string
    /** La place peut être gardée (sinon « Quitter » tout court). */
    keep?: boolean
    onresume: () => void
    onquit: (keepPlace: boolean) => void
  } = $props()

  type Phase = 'vide' | 'recup' | 'gagne' | 'pause'
  let phase = $state<Phase>('vide')
  let qs = $state<RecoveryQuestion[]>([])
  let k = $state(0)
  let marks = $state<Verdict[]>([])
  let picked = $state<number | undefined>()
  let verdict = $state<Verdict | undefined>()
  let title = $state<Title | undefined>()
  let streak = 0
  let busy = $state(false)

  let h = $derived($heartsLive)
  const silent = silentLive()
  // Le Jeu du jour de Vulpita rend aussi des cœurs (+2, une fois par jour) : proposé ici tant qu'il n'est pas gagné (Storklang v3).
  let jeuOffert = $derived(!!h && minigameAvailable(h.state, dayKey(new Date())))
  /** On quitte l'exercice (la place est gardée comme avec « Quitter ») puis on ouvre le jeu. */
  function jouerJeu() {
    onquit(keep)
    setTimeout(() => go('accueil', routeOf(gameFor(dayKey(new Date()), !!$silent))), 0)
  }
  // Plume de résurrection (v0.14, maquette O3) : +5 à la place de la récupération.
  let plumes = $derived(count($inventoryLive, 'plume'))
  async function plume(e?: Event) {
    if (busy) return
    busy = true
    const from = e?.currentTarget as Element | undefined
    const src = $look('plume')
    const n = await drink('plume')
    busy = false
    if (n !== undefined) {
      void absorb('plume', from, '.ligne', src)
      feedback('fin')
      onresume()
    }
  }
  let faults = $derived(marks.filter((m) => m === 'faux').length)
  // Phrase « gardé à la question n » : une par type d'exercice (l'accord ta/ton dépend de la langue, pas du code).
  let gardé = $derived(t(nom === 'rappel' ? 'plusDeCoeurs.gardee.rappel' : nom === 'leçon' ? 'plusDeCoeurs.gardee.lecon' : 'plusDeCoeurs.gardee.quiz', { n: question }))

  $effect(() => {
    if (phase === 'vide' && h && h.tries <= 0) phase = 'pause'
  })

  async function start() {
    if (busy) return
    busy = true
    const ctx = await loadReviewContext()
    qs = await buildRecovery(ctx.items)
    k = 0
    marks = []
    picked = undefined
    verdict = undefined
    busy = false
    phase = 'recup'
  }

  async function pick(i: number) {
    const cur = qs[k]
    if (!cur || verdict) return
    picked = i
    verdict = grade(cur.q, i)
    streak = verdict === 'juste' ? streak + 1 : 0
    title = verdictTitle(verdict, streak)
    answerFeedback(verdict, title.tone)
    marks = [...marks, verdict]
    await recordRecoveryAnswer($state.snapshot(cur.q), verdict)
  }

  async function next() {
    if (busy) return
    if (faults > RECOVERY_FAULTS) return end(false)
    if (k + 1 >= qs.length) return end(true)
    k += 1
    picked = undefined
    verdict = undefined
  }

  async function end(success: boolean) {
    busy = true
    await finishRecovery(success)
    busy = false
    if (success) {
      feedback('fin')
      phase = 'gagne'
    } else {
      phase = 'pause' // un seul essai par jour (Storklang v3)
    }
  }

  let cur = $derived(qs[k])
  let left = $derived(RECOVERY_QUESTIONS - marks.length)
</script>

<div class="gate" role="dialog" aria-modal="true" aria-labelledby="gate-title">
  {#if phase === 'vide'}
    <div class="sheet">
      <span class="handle" aria-hidden="true"></span>
      <div class="head">
        <Cigogne humeur="triste" taille={84} />
        <div class="h-txt">
          <CoeursLigne count={0} size={18} />
          <h1 id="gate-title">{t('plusDeCoeurs.titre')}</h1>
          <span class="muted s14">{keep ? gardé : t('plusDeCoeurs.continuer')}</span>
        </div>
      </div>
      <div class="frise" aria-hidden="true"></div>
      <div class="card info">
        <b>{t('plusDeCoeurs.quiz')}</b>
        <span class="muted s13">{t('plusDeCoeurs.regles', { questions: RECOVERY_QUESTIONS, fautes: RECOVERY_FAULTS, gain: RECOVERY_GAIN })}</span>
        <span class="ocre s12">{t('plusDeCoeurs.essai')}</span>
      </div>
{#if plumes > 0}<button class="btn block big plume" disabled={busy} onclick={plume}><img src={$look('plume')} alt="" width="26" height="26" />{t('plusDeCoeurs.plume', { n: PLUME_GAIN })}</button>{/if}
      <button class="btn block big" class:braise={plumes === 0} class:secondary={plumes > 0} disabled={busy} onclick={start}>{t('plusDeCoeurs.lancer')}</button>
      {#if plumes > 0}<span class="muted s12 center-t">{t('plusDeCoeurs.plumes', { n: plumes })}</span>{/if}
      {#if jeuOffert}<button class="btn secondary block" disabled={busy} onclick={jouerJeu}>{t('plusDeCoeurs.jeuVulpita', { n: MINIGAME_GAIN })}</button>{/if}
      <button class="later" onclick={() => onquit(keep)}>{keep ? t('plusDeCoeurs.quitterGarder') : t('plusDeCoeurs.quitter')}</button>
    </div>
  {:else if phase === 'recup' && cur}
    <section class="recup">
      <div class="r-top">
        <span class="label ocre">{t('plusDeCoeurs.recuperation')}</span>
        <span class="steps" aria-hidden="true">
          {#each Array(RECOVERY_QUESTIONS) as _, i}<span class="step" class:ok={marks[i] && marks[i] !== 'faux'} class:ko={marks[i] === 'faux'}></span>{/each}
        </span>
        <span class="muted s13">{marks.length}/{RECOVERY_QUESTIONS}</span>
      </div>
      <div class="r-sub">
        <span class="muted s12">{cur.misses ? t('plusDeCoeurs.tiree', { n: cur.misses }) : t('plusDeCoeurs.dejaVu')}</span>
        {#if faults >= 1}<span class="bad s12">{t('plusDeCoeurs.fauteUtilisee')}</span>{/if}
      </div>
      <Consigne text={cur.q.instruction} />
      <h2 id="gate-title" class="question" lang={cur.q.promptLang === 'ro' ? 'ro' : undefined}>{cur.q.prompt}</h2>
      <div class="choices">
        {#each cur.q.choices ?? [] as c, i}
          <button class="choice" class:sel={picked === i && verdict !== 'faux'} class:wrong={picked === i && verdict === 'faux'}
            class:right={verdict === 'faux' && c === cur.q.answer} disabled={!!verdict}
            lang={cur.q.kind === 'qcm-prod' ? 'ro' : undefined} onclick={() => pick(i)}>{c}</button>
        {/each}
      </div>
      <div class="grow"></div>
      {#if verdict}
        <div class="feedback" class:faux={verdict === 'faux'} role="status" use:eclatVerdict={eclatPourTon(verdict === 'faux' ? 'faux' : (title?.tone ?? 'juste'))}>
          {#if verdict === 'faux'}
            <b lang={title?.lang}>{title?.text}</b> {t('plusDeCoeurs.reponse')} <span lang={cur.q.kind === 'qcm-rec' ? undefined : 'ro'}>{cur.q.answer}</span>.
            {faults > RECOVERY_FAULTS ? t('plusDeCoeurs.deuxiemeFaute') : t('plusDeCoeurs.fautePermise')}
          {:else}
            <b lang={title?.lang}>{title?.text}</b> {left > 0 ? t('plusDeCoeurs.encore', { n: left }) : t('plusDeCoeurs.derniere')}
          {/if}
          <button class="btn block big" disabled={busy} onclick={next}>{t('plusDeCoeurs.continuerBtn')}</button>
        </div>
      {/if}
    </section>
  {:else if phase === 'gagne'}
    <section class="center-col">
      <div class="grow"></div>
      <Cigogne humeur="fiere" taille={140} />
      <span class="ocre s14 bold">{t(faults ? 'plusDeCoeurs.surN' : 'plusDeCoeurs.surNSansFaute', { n: RECOVERY_QUESTIONS - faults, total: RECOVERY_QUESTIONS })}</span>
      <h1 id="gate-title">{t('plusDeCoeurs.regagnes')}</h1>
      <span class="gain"><CoeursLigne count={h?.count ?? RECOVERY_GAIN} size={24} /><b class="plus">+{RECOVERY_GAIN}</b></span>
      <span class="muted s14 txt">{t('plusDeCoeurs.repasses')}</span>
      <div class="grow"></div>
      <div class="frise full" aria-hidden="true"></div>
      <button class="btn block big" onclick={onresume}>{keep ? t('plusDeCoeurs.reprendreQ', { n: question }) : t('plusDeCoeurs.reprendre')}</button>
    </section>
  {:else}
    <section class="center-col">
      <div class="grow"></div>
      <Cigogne humeur="triste" taille={120} />
      <span class="label">{t('plusDeCoeurs.pause')}</span>
      <h1 id="gate-title">{h?.nextAt ? t('plusDeCoeurs.repriseA', { heure: hhmm(h.nextAt) }) : t('plusDeCoeurs.repriseBientot')}</h1>
      <span class="muted s13">{t('plusDeCoeurs.rechargeAuto', { h: regles().heures })}</span>
      <span class="muted s14 txt">{t('plusDeCoeurs.pause1')}{keep ? ` ${gardé}` : ''} {t('plusDeCoeurs.pause2')}</span>
      <CoeursLigne count={0} size={18} />
      <div class="grow"></div>
      {#if plumes > 0}<button class="btn block big plume" disabled={busy} onclick={plume}><img src={$look('plume')} alt="" width="26" height="26" />{t('plusDeCoeurs.plume', { n: PLUME_GAIN })}</button>{/if}
      {#if jeuOffert}<button class="btn block big" class:braise={plumes === 0} class:secondary={plumes > 0} disabled={busy} onclick={jouerJeu}>{t('plusDeCoeurs.jeuVulpita', { n: MINIGAME_GAIN })}</button>{/if}
      <button class="btn block big" class:secondary={plumes > 0 || jeuOffert} onclick={() => onquit(keep)}>{keep ? t('plusDeCoeurs.quitterGarder') : t('plusDeCoeurs.quitter')}</button>
    </section>
  {/if}
</div>

<style>
  .gate { position: fixed; inset: 0; z-index: 40; background: rgb(0 0 0 / .6); display: flex; flex-direction: column; justify-content: flex-end; }
  .gate > section { flex: 1; background: var(--bg); display: flex; flex-direction: column; gap: 12px; padding: calc(20px + env(safe-area-inset-top)) max(20px, calc(50% - 260px)) calc(20px + env(safe-area-inset-bottom)); overflow-y: auto; }
  .sheet { background: var(--surface); border-radius: 18px 20px 0 0; border-top: 1px solid var(--line); display: flex; flex-direction: column; gap: 12px; padding: 10px max(20px, calc(50% - 260px)) calc(20px + env(safe-area-inset-bottom)); animation: up .25s ease-out; }
  :global(html.reduce-motion) .sheet { animation: none; }
  @keyframes up { from { transform: translateY(40px); opacity: 0; } }
  .handle { align-self: center; width: 40px; height: 4px; border-radius: 4px; background: var(--line); }
  .head { display: flex; gap: 14px; align-items: center; }
  .h-txt { display: flex; flex-direction: column; gap: 6px; }
  h1 { margin: 0; font-size: 26px; font-weight: 700; }
  h2 { margin: 0; font-family: var(--font-title); font-size: 30px; font-weight: 700; text-align: center; }
  .info { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; background: var(--surface-2); }
  .big { min-height: 56px; font-size: 17px; }
  .plume { display: flex; align-items: center; justify-content: center; gap: 10px; }
  .plume img { image-rendering: pixelated; }
  .center-t { text-align: center; }
  .later { min-height: 44px; background: none; border: 0; color: var(--text-2); font-size: 14px; cursor: pointer; }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .ocre { color: var(--ocre); }
  .bad { color: var(--accent); }
  .bold { font-weight: 700; }
  .s14 { font-size: 14px; } .s13 { font-size: 13px; } .s12 { font-size: 12px; }
  .r-top { display: flex; align-items: center; gap: 10px; }
  .r-top .label { color: var(--ocre); }
  .steps { flex: 1; display: flex; gap: 4px; }
  .step { flex: 1; height: 6px; border-radius: 4px; background: var(--surface-2); }
  .step.ok { background: var(--ocre); }
  .step.ko { background: var(--accent); }
  .r-sub { display: flex; justify-content: space-between; gap: 12px; }
  .choices { display: flex; flex-direction: column; gap: 10px; margin-top: 8px; }
  .choice { min-height: 54px; text-align: left; padding: 0 16px; border-radius: 20px; background: transparent; border: 1px solid var(--chip-line); color: var(--text); font-size: 16px; font-weight: 600; cursor: pointer; box-shadow: none; }
  .choice:disabled { cursor: default; }
  .choice.sel { background: color-mix(in srgb, var(--accent) 14%, var(--surface)); color: var(--accent-soft); }
  .choice.right { background: color-mix(in srgb, var(--juste) 24%, var(--surface)); color: var(--juste); }
  .choice.wrong { background: color-mix(in srgb, var(--accent) 22%, var(--surface)); color: var(--accent-soft); }
  .grow { flex: 1; }
  .center-col { align-items: center; text-align: center; }
  .center-col .btn, .center-col .later { align-self: stretch; }
  .txt { max-width: 320px; line-height: 1.45; }
  .gain { display: inline-flex; align-items: center; gap: 8px; }
  .plus { font-family: var(--font-title); font-size: 22px; color: var(--accent); }
  .frise.full { align-self: stretch; }
</style>
