<script lang="ts">
  import { t } from '../../i18n'
  import SonIcone from '../SonIcone.svelte'
  // Premier lancement : O1 bienvenue, O2 voix, O3 objectif, O4 test, O5 résultat, O6 sauvegarde.
  // Toutes les étapes après O1 se passent. Rien ici ne touche aux cartes ni à l'historique.
  import './onboarding.css'
  import { onMount } from 'svelte'
  import Cigogne from '../Cigogne.svelte'
  import PlacementTest from './PlacementTest.svelte'
  import PlacementResult from './PlacementResult.svelte'
  import { onboarding } from './state.svelte'
  import { go } from '../router.svelte'
  import { canSpeak, romanianVoices, speakTarget } from '../speech'
  import { install, promptInstall } from '../install.svelte'
  import { db, requestPersistence } from '../../db/db'
  import { exportAll, downloadBackup } from '../../db/backup-io'
  import { finishOnboarding, hasProgress, patchSettings, saveDailyGoal, savePlacement } from '../../db/onboarding'
  import { GOAL_CHOICES, initialGoal, RECOMMENDED_GOAL, type PlacementResult as Result } from '../../engine/placement'
  import { goalXp } from '../../engine/xp'
  import LangTiles from '../LangTiles.svelte'
  import { getTargetLang, getUiLang, isLangCode, LANG_NAMES, LEARN_LANGS, UI_LANGS, type LangCode } from '../../engine/langs'
  import { changeTargetLang, changeUiLang } from '../../i18n/ui-lang'
  import type { PlacementMode } from '../../engine/placement'

  type Step = 'o0' | 'o1' | 'o2' | 'o3' | 'o3t' | 'o4' | 'o5' | 'o6'
  const testOnly = onboarding.mode === 'test'

  // Langue apprise choisie en o0 (appliquée à la fin : changer de langue recharge l'appli).
  const SAVED_TARGET = 'storklang.ob.target'
  const savedTarget = sessionStorage.getItem(SAVED_TARGET)
  let chosenTarget = $state<LangCode>(isLangCode(savedTarget) && LEARN_LANGS.some((l) => l.code === savedTarget) ? savedTarget : getTargetLang())
  let uiOpen = $state(false)
  let testMode = $state<PlacementMode>('complet')
  // Voix, test de niveau et accueil sont écrits pour le roumain : pour une autre langue, le parcours est plus court.
  let ORDER = $derived<Step[]>(chosenTarget === 'ro' ? ['o0', 'o1', 'o2', 'o3', 'o3t', 'o4', 'o5', 'o6'] : ['o0', 'o3', 'o6'])

  let step = $state<Step>(testOnly ? 'o4' : 'o0')
  let index = $derived(ORDER.indexOf(step))
  let result = $state<Result | null>(null)

  // ——— O2 : voix ———
  let voices = $state<SpeechSynthesisVoice[] | null>(null)
  let voiceURI = $state<string | undefined>(undefined)
  let showHelp = $state(false)
  async function detectVoices() {
    voices = await romanianVoices()
    const s = await db.settings.get('me')
    const saved = s?.voices?.ro
    voiceURI = saved && voices.some((v) => v.voiceURI === saved) ? saved : voices[0]?.voiceURI
    if (!voices.length) showHelp = true
  }
  async function pickVoice(uri: string) {
    voiceURI = uri
    await patchSettings({ voices: await withVoice(uri) })
    speakTarget(PHRASE, { lang: 'ro' })
  }
  /** Voix roumaine choisie, rangée avec celles des autres langues (schéma 3). */
  async function withVoice(uri: string) {
    return { ...(await db.settings.get('me'))?.voices, ro: uri }
  }
  const PHRASE = 'Bine ai venit în Moldova!'

  // ——— O3 : objectif ———
  let goal = $state(RECOMMENDED_GOAL)
  const GOAL_KEY: Record<number, 'tranquille' | 'regulier' | 'soutenu' | 'intensif'> = { 200: 'tranquille', 400: 'regulier', 600: 'soutenu', 900: 'intensif' }

  // ——— O6 : sauvegarde ———
  let persisted = $state<boolean | null>(null)
  let exported = $state(false)
  let installMsg = $state('')

  onMount(async () => {
    const [profile, progress] = await Promise.all([db.profile.get('me'), hasProgress()])
    goal = initialGoal(profile ? goalXp(profile) : undefined, progress)
  })

  $effect(() => {
    if (step === 'o2' && voices === null) detectVoices()
    if (step === 'o6' && persisted === null) requestPersistence().then((p) => (persisted = p))
  })

  function next(to?: Step) {
    step = to ?? ORDER[index + 1]
    window.scrollTo(0, 0)
  }

  async function voiceOk() {
    await patchSettings({ voiceCheck: 'ok', ...(voiceURI ? { voices: await withVoice(voiceURI) } : {}) })
    next()
  }
  async function voiceLater() {
    await patchSettings({ voiceCheck: voices?.length ? 'plus-tard' : 'absente' })
    next()
  }

  async function goalDone() {
    await saveDailyGoal(goal)
    next()
  }

  async function testDone(r: Result | null) {
    if (!r) return testOnly ? close() : next('o6')
    result = r
    await savePlacement(r)
    next('o5')
  }

  async function onExport() {
    try {
      await downloadBackup(await exportAll(__APP_VERSION__))
      exported = true
    } catch (err) {
      console.error('Export impossible', err)
    }
  }
  async function onInstall() {
    if (install.available) {
      const ok = await promptInstall()
      installMsg = ok ? '' : t('onboarding.installAnnulee')
    } else {
      installMsg = t('onboarding.installChrome')
    }
  }

  async function finish() {
    if (!testOnly) await finishOnboarding()
    if (!testOnly && chosenTarget !== getTargetLang()) return changeTargetLang(chosenTarget)
    close()
  }
  function close() {
    onboarding.open = false
    go(testOnly ? 'profil' : 'accueil')
  }
</script>

{#if step === 'o4'}
  <PlacementTest onDone={testDone} mode={testMode} />
{:else if step === 'o5' && result}
  <PlacementResult {result} dots={testOnly ? null : index} onNext={() => (testOnly ? close() : next('o6'))} onSkip={() => (testOnly ? close() : next('o6'))} />
{:else}
  <div class="ob">
    <div class="ob-top">
      <div class="ob-dots" role="img" aria-label={t('onboarding.etapeAria', { n: index + 1, total: ORDER.length })}>
        {#each ORDER as _, i}<span class:on={i <= index} class:cur={i === index}></span>{/each}
      </div>
      {#if step !== 'o1'}
        <button class="ob-skip" onclick={() => (step === 'o6' ? finish() : step === 'o3t' ? next('o6') : next())}>{t('onboarding.passer')}</button>
      {/if}
    </div>

    {#if step === 'o0'}
      <div class="ob-head">
        <Cigogne humeur="contente" taille={96} />
        <h1>{t('premiereLangue.titre')}</h1>
      </div>
      <LangTiles selected={chosenTarget} available={LEARN_LANGS.map((l) => l.code)} onselect={(c) => (chosenTarget = c)} />
      <p class="o0-parle">
        {t('premiereLangue.parle', { langue: LANG_NAMES[getUiLang()] })} ·
        <button class="ob-link inline" aria-expanded={uiOpen} onclick={() => (uiOpen = !uiOpen)}>{t('premiereLangue.modifier')}</button>
      </p>
      {#if uiOpen}
        <div class="o0-ui" role="radiogroup" aria-label={t('premiereLangue.langueInterface')}>
          {#each UI_LANGS as l}
            <button class="btn secondary" role="radio" aria-checked={getUiLang() === l.code} lang={l.code} onclick={() => { sessionStorage.setItem(SAVED_TARGET, chosenTarget); changeUiLang(l.code) }}>{l.name}</button>
          {/each}
        </div>
      {/if}
      <div class="ob-fill"></div>
      <div class="ob-cta"><button class="btn block" onclick={() => next()}>{t('onboarding.continuer')}</button></div>

    {:else if step === 'o3t'}
      <div class="ob-head">
        <h1>{t('premiereLangue.niveauTitre', { langue: t('langues.ro') })}</h1>
      </div>
      <div class="goals" role="radiogroup" aria-label={t('premiereLangue.aria')}>
        {#each ['rapide', 'complet'] as const as m}
          <label class="goal" class:sel={testMode === m}>
            <input type="radio" name="testmode" value={m} bind:group={testMode} />
            <span class="radio" aria-hidden="true"></span>
            <span class="txt">
              <span class="t">{t(`premiereLangue.${m}.nom`)}{#if m === 'complet'}<span class="reco">{t('premiereLangue.conseille')}</span>{/if}</span>
              <span class="d">{t(`premiereLangue.${m}.detail`)}</span>
            </span>
          </label>
        {/each}
      </div>
      <div class="ob-fill"></div>
      <div class="ob-cta">
        <button class="btn block" onclick={() => next('o4')}>{t('premiereLangue.commencerTest')}</button>
        <button class="ob-link" onclick={() => next('o6')}>{t('premiereLangue.jeDebute', { langue: t('langues.ro') })}</button>
      </div>

    {:else if step === 'o1'}
      <div class="o1">
        <Cigogne humeur="contente" taille={150} />
        <span lang="ro" class="ob-kicker ro-hello">{t('onboarding.bonjourRo')}</span>
        <h1>{t('onboarding.salut')}</h1>
        <p class="muted">{t('onboarding.intro')}</p>
      </div>
      <div class="ob-fill"></div>
      <div class="ob-box notes">
        <span><b>{t('onboarding.laVoix')}</b> {t('onboarding.accentNote')}</span>
        <span><span class="md-badge">MD</span> {t('onboarding.mdNote')}</span>
      </div>
      <div class="ob-cta"><button class="btn block" onclick={() => next()}>{t('onboarding.commencer')}</button></div>

    {:else if step === 'o2'}
      <div class="ob-head">
        <h1>{t('onboarding.voixTitre')}</h1>
        <p>{t('onboarding.voixIntro')}</p>
      </div>
      <div class="speaker">
        <button class="spk" aria-label={t('onboarding.ecouterPhraseAria')} onclick={() => speakTarget(PHRASE, { lang: 'ro' })} disabled={!canSpeak()}>
          <SonIcone size={44} />
        </button>
        <span lang="ro" class="phrase">{PHRASE}</span>
        <span class="muted">{t('onboarding.bienvenue')}</span>
      </div>
      {#if voices && voices.length > 1}
        <label class="voice-pick">
          <span class="muted">{t('onboarding.voixRoumaine')}</span>
          <select value={voiceURI} onchange={(e) => pickVoice(e.currentTarget.value)}>
            {#each voices as v}<option value={v.voiceURI}>{v.name}</option>{/each}
          </select>
        </label>
      {/if}
      {#if showHelp}
        <div class="ob-box help" role="note">
          {#if voices && !voices.length}<p><b>{t('onboarding.aucuneVoix')}</b></p>{/if}
          <p class="muted">{t('onboarding.installerAndroid')}</p>
          <ol>
            <li>{t('onboarding.aide1Avant')}<b>{t('onboarding.aide1Gras')}</b>{t('onboarding.aide1Apres')}</li>
            <li>{t('onboarding.aide2Avant')}<b>{t('onboarding.aide2Gras')}</b>{t('onboarding.aide1Apres')}</li>
            <li>{t('onboarding.aide3Avant')}<b>{t('onboarding.aide3Gras1')}</b>{t('onboarding.aide3Milieu')}<b>{t('onboarding.aide3Gras2')}</b>{t('onboarding.aide3Apres')}</li>
            <li>{t('onboarding.aide4')}</li>
          </ol>
          <button class="btn secondary block" onclick={() => { voices = null; detectVoices().then(() => speakTarget(PHRASE, { lang: 'ro' })) }}>{t('onboarding.reessayer')}</button>
        </div>
      {/if}
      <div class="ob-fill"></div>
      <div class="ob-cta">
        <button class="btn block" onclick={voiceOk}>{t('onboarding.jeLEntends')}</button>
        {#if !showHelp}
          <button class="btn secondary block" onclick={() => (showHelp = true)}>{t('onboarding.jeNEntendsRien')}</button>
        {/if}
        <button class="ob-link" onclick={voiceLater}>{t('onboarding.plusTard')}</button>
      </div>

    {:else if step === 'o3'}
      <div class="ob-head">
        <h1>{t('onboarding.objectifTitre')}</h1>
        <p>{t('onboarding.objectifIntro', { explication: t('onboarding.objectifExplication') })}</p>
      </div>
      <div class="goals" role="radiogroup" aria-label={t('onboarding.objectifAria')}>
        {#each GOAL_CHOICES as g}
          <label class="goal" class:sel={goal === g}>
            <input type="radio" name="goal" value={g} bind:group={goal} />
            <span class="radio" aria-hidden="true"></span>
            <span class="txt">
              <span class="t">{t(`onboarding.objectifs.${GOAL_KEY[g]}.nom`)}{#if g === RECOMMENDED_GOAL}<span class="reco">{t('onboarding.conseille')}</span>{/if}</span>
              <span class="d">{t(`onboarding.objectifs.${GOAL_KEY[g]}.detail`)}</span>
            </span>
            <span class="n">{g}<span class="sr">{t('onboarding.xpCourt')}</span></span>
          </label>
        {/each}
      </div>
      <div class="ob-cta"><button class="btn block" onclick={goalDone}>{t('onboarding.continuer')}</button></div>

    {:else if step === 'o6'}
      <div class="ob-head">
        <h1>{t('onboarding.garderTitre')}</h1>
        <p>{t('onboarding.garderIntro')}</p>
      </div>
      <div class="checks">
        <div class="row">
          <span class="tick" class:ok={persisted} aria-hidden="true">{#if persisted}✓{/if}</span>
          <div>
            <span class="t">{persisted ? t('onboarding.durableOui') : persisted === false ? t('onboarding.durableNon') : t('onboarding.durableAttente')}</span>
            <span class="d">
              {#if persisted === false}
                {t('onboarding.durableNonDetail')}
              {:else}
                {t('onboarding.durableOuiDetail')}
              {/if}
            </span>
            {#if persisted === false}
              <button class="mini" onclick={async () => (persisted = await requestPersistence())}>{t('onboarding.redemander')}</button>
            {/if}
          </div>
        </div>
        <div class="row">
          <span class="tick" class:ok={exported} aria-hidden="true">{#if exported}✓{/if}</span>
          <div>
            <span class="t">{t('onboarding.sauvegardeExportee')}</span>
            <span class="d">{t('onboarding.sauvegardeDetail')}</span>
            <button class="mini" onclick={onExport}>{exported ? t('onboarding.exporterNouveau') : t('onboarding.exporterMaintenant')}</button>
          </div>
        </div>
        <div class="row">
          <span class="tick" class:ok={install.installed} aria-hidden="true">{#if install.installed}✓{/if}</span>
          <div>
            <span class="t">{t('onboarding.appAccueil')}</span>
            <span class="d">{install.installed ? t('onboarding.installee') : t('onboarding.pasInstallee')}</span>
            {#if !install.installed}<button class="mini" onclick={onInstall}>{t('onboarding.installer')}</button>{/if}
            {#if installMsg}<span class="d">{installMsg}</span>{/if}
          </div>
        </div>
      </div>
      <div class="ob-fill"></div>
      <div class="ob-cta"><button class="btn block" onclick={finish}>{t('onboarding.cParti')}</button></div>
    {/if}
  </div>
{/if}

<style>
  .o1 { padding-top: 28px; display: flex; flex-direction: column; align-items: center; text-align: center; gap: 10px; }
  .o1 h1 { font-size: 26px; margin: 0; }
  .o1 p { margin: 0; font-size: 15px; }
  .ro-hello { font-size: 14px; text-transform: none; letter-spacing: 0; }
  .notes { display: grid; gap: 8px; font-size: 14px; color: var(--text-2); }
  .notes b { color: var(--text); }

  .speaker { display: flex; flex-direction: column; align-items: center; gap: 10px; padding: 36px 0 12px; text-align: center; }
  .spk { width: 112px; height: 112px; border-radius: 999px; border: 0; background: var(--accent-btn); color: #fff; display: grid; place-items: center; cursor: pointer; }
  .spk:disabled { opacity: .4; }
  .phrase { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .voice-pick { display: grid; gap: 6px; margin-top: 8px; font-size: 14px; }
  .voice-pick select { min-height: 44px; background: var(--surface); color: var(--text); border: 1px solid var(--line); border-radius: var(--radius-s); padding: 0 10px; font: inherit; }
  .help { margin-top: 12px; font-size: 14px; }
  .help ol { margin: 0 0 12px; padding-left: 1.2em; display: grid; gap: 4px; }

  .goals { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 10px; padding: 20px 0; }
  .goal { display: flex; align-items: center; gap: 14px; padding: 14px 16px; background: var(--surface); border: 0; border-radius: var(--radius); cursor: pointer; }
  .goal.sel { background: var(--sel-bg); }
  .goal input { position: absolute; opacity: 0; pointer-events: none; }
  .goal:has(input:focus-visible) { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .radio { width: 22px; height: 22px; flex: none; border-radius: 999px; border: 2px solid var(--line); display: grid; place-items: center; }
  .goal.sel .radio { border-color: var(--ocre); }
  .goal.sel .radio::after { content: ''; width: 12px; height: 12px; border-radius: 999px; background: var(--ocre); }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 2px; }
  .t { font-size: 16px; font-weight: 700; }
  .d { font-size: 13px; color: var(--text-2); line-height: 1.45; }
  .reco { font-size: 11px; font-weight: 700; color: var(--ocre); margin-left: 6px; }
  .n { font-family: var(--font-title); font-size: 24px; font-weight: 700; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

  .checks { display: grid; margin-top: 20px; background: var(--surface); border-radius: 18px; }
  .row { display: flex; gap: 12px; align-items: flex-start; padding: 14px 16px; }
  /* Audit UX/UI : une seule liste, sans cadre par ligne. */
  .checks .row + .row { box-shadow: inset 0 1px 0 var(--line); }
  .row > div { flex: 1; display: flex; flex-direction: column; gap: 6px; }
  .tick { width: 28px; height: 28px; flex: none; border-radius: 999px; border: 2px solid var(--line); display: grid; place-items: center; font-weight: 700; color: #17120f; }
  .tick.ok { background: var(--ocre); border-color: var(--ocre); }
  .mini { align-self: flex-start; min-height: 40px; padding: 0 14px; background: var(--surface-2); color: var(--text); border: 0; border-radius: 10px; font-size: 13px; font-weight: 600; cursor: pointer; }
</style>
