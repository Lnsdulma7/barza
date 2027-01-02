<script lang="ts">
  // Premiers pas du pur débutant (« jamais pratiqué », planche du fil « Adapter l'accueil aux vrais débutants ») : 3 mots à découvrir,
  // puis 3 questions pour les retrouver. Rien à perdre : ni cœur, ni XP, une mauvaise réponse montre simplement la bonne.
  import './onboarding.css'
  import { t } from '../../i18n'
  import type { LangCode } from '../../engine/langs'
  import type { Decouverte } from '../../engine/decouverte'
  import { speakTarget } from '../speech'
  import SonIcone from '../SonIcone.svelte'
  import { lecture } from './decouverte-data'

  let { exercice, lang, onfin, onquitter }: { exercice: Decouverte; lang: LangCode; onfin: () => void; onquitter: () => void } = $props()

  const NB = exercice.mots.length
  const TOTAL = NB * 2
  let etape = $state(0)
  let choisi = $state<string | null>(null)
  let suivant = $state<HTMLButtonElement>()

  let apprend = $derived(etape < NB)
  let mot = $derived(apprend ? exercice.mots[etape] : exercice.questions[etape - NB].mot)
  let question = $derived(apprend ? null : exercice.questions[etape - NB])
  let romaji = $derived(lecture(mot.text, mot.ruby, lang))
  /** La jauge se remplit à la fin de chaque étape, pas au début : la dernière étape la finit. */
  let avance = $derived((etape + (apprend || choisi !== null ? 1 : 0)) / TOTAL)

  /** Les boutons se verrouillent après la réponse : le focus passe au bouton suivant (clavier, lecteur d'écran). */
  function repondre(c: string) {
    choisi = c
    queueMicrotask(() => suivant?.focus())
  }

  $effect(() => {
    // Le mot s'entend dès qu'il apparaît (changement d'étape).
    void etape
    speakTarget(mot.text, { lang })
  })

  function suite() {
    if (etape + 1 >= TOTAL) return onfin()
    etape++
    choisi = null
    window.scrollTo(0, 0)
  }
</script>

<div class="ob">
  <div class="top">
    <button class="x" aria-label={t('placementTest.quitterAria')} onclick={onquitter}>
      <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" /></svg>
    </button>
    <div class="jauge" role="progressbar" aria-label={t('placementTest.avancementAria')} aria-valuemin="0" aria-valuemax="100" aria-valuenow={Math.round(avance * 100)}><i style:width="{avance * 100}%"></i></div>
  </div>
  <span class="ob-kicker">{t('parcours.decouverte.kicker')} · {t(apprend ? 'parcours.decouverte.nouveau' : 'parcours.decouverte.retrouve')}</span>

  {#key etape}
    <div class="mot-bloc">
      <span {lang} class="mot" class:long={mot.text.length > 9}>{mot.text}</span>
      {#if romaji}<span class="lecture muted">{romaji}</span>{/if}
      <button class="spk" aria-label={t('placementTest.reecouterAria')} onclick={() => speakTarget(mot.text, { lang })}><SonIcone size={32} /></button>
      {#if apprend}<span class="sens">{mot.sens}</span>{/if}
    </div>
    {#if question}
      <p class="muted quoi">{t('parcours.decouverte.question')}</p>
      <div class="choices" role="group" aria-label={t('placementTest.reponsesAria')}>
        {#each question.choix as c}
          <button aria-pressed={choisi === c} class:ok={choisi !== null && c === mot.sens} class:ko={choisi === c && c !== mot.sens} disabled={choisi !== null} onclick={() => repondre(c)}>{c}</button>
        {/each}
      </div>
      <p class="retour" class:bien={choisi !== null && choisi === mot.sens} aria-live="polite">{#if choisi !== null}{choisi === mot.sens ? t('parcours.decouverte.bien') : t('parcours.decouverte.cetait', { sens: mot.sens })}{/if}</p>
    {/if}
  {/key}

  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" bind:this={suivant} disabled={!apprend && choisi === null} onclick={suite}>{t(apprend ? 'parcours.decouverte.compris' : 'parcours.continuer')}</button></div>
</div>

<style>
  .top { display: flex; align-items: center; gap: 14px; }
  .jauge { flex: 1; height: 12px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .jauge i { display: block; height: 100%; min-width: 12px; border-radius: 999px; background: var(--sq-on); transition: width .45s ease-out; }
  @media (prefers-reduced-motion: reduce) { .jauge i { transition: none; } }
  .x { width: 44px; height: 44px; margin-left: -12px; display: grid; place-items: center; background: none; border: 0; color: var(--text-2); cursor: pointer; }
  .mot-bloc { display: flex; flex-direction: column; align-items: center; gap: 6px; padding-top: 28px; }
  .mot { font-family: var(--font-title); font-size: 40px; font-weight: 800; line-height: 1.2; text-align: center; overflow-wrap: break-word; max-width: 100%; }
  .mot.long { font-size: 30px; }
  .lecture { font-size: 16px; }
  .spk { width: 68px; height: 68px; margin-top: 14px; border-radius: 999px; border: 0; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  /* Pas un bouton : pas de cadre, pour ne pas ressembler aux choix de l'étape suivante. */
  .sens { margin-top: 18px; align-self: stretch; text-align: center; font-size: 24px; font-weight: 800; padding: 10px 14px; }
  .quoi { text-align: center; margin: 22px 0 10px; font-size: 14px; }
  .choices { display: flex; flex-direction: column; gap: 10px; }
  .choices button { min-height: 56px; padding: 8px 14px; background: var(--surface); color: var(--text); border: 2px solid var(--line); border-radius: var(--radius-s); font-size: 17px; font-weight: 700; text-align: left; cursor: pointer; }
  .choices button.ok { border-color: var(--sq-line-on); background: var(--sq-card-on); }
  .choices button.ko { border-color: var(--text); }
  .choices button:disabled { cursor: default; }
  .retour { min-height: 22px; margin: 10px 0 0; text-align: center; font-size: 14px; font-weight: 700; color: var(--text-2); }
  .retour.bien { color: var(--sq-line-on); }
  .btn:disabled { opacity: .45; cursor: default; }
</style>
