<script lang="ts">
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
  import { canSpeak, romanianVoices, speakRo } from '../speech'
  import { install, promptInstall } from '../install.svelte'
  import { db, requestPersistence } from '../../db/db'
  import { exportAll, downloadBackup } from '../../db/backup-io'
  import { finishOnboarding, hasProgress, patchSettings, saveDailyGoal, savePlacement } from '../../db/onboarding'
  import { GOAL_CHOICES, initialGoal, RECOMMENDED_GOAL, type PlacementResult as Result } from '../../engine/placement'
  import { GOAL_UNIT } from './goal-unit'
  import { goalXp } from '../../engine/xp'

  type Step = 'o1' | 'o2' | 'o3' | 'o4' | 'o5' | 'o6'
  const ORDER: Step[] = ['o1', 'o2', 'o3', 'o4', 'o5', 'o6']
  const testOnly = onboarding.mode === 'test'

  let step = $state<Step>(testOnly ? 'o4' : 'o1')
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
    speakRo(PHRASE)
  }
  /** Voix roumaine choisie, rangée avec celles des autres langues (schéma 3). */
  async function withVoice(uri: string) {
    return { ...(await db.settings.get('me'))?.voices, ro: uri }
  }
  const PHRASE = 'Bine ai venit în Moldova!'

  // ——— O3 : objectif ———
  let goal = $state(RECOMMENDED_GOAL)
  const GOALS: Record<number, [string, string]> = {
    200: ['Tranquille', '≈ 20 révisions, pour garder le fil'],
    400: ['Régulier', '≈ 40 révisions, le bon rythme vers B2'],
    600: ['Soutenu', '≈ 60 révisions, les jours où tu as du temps'],
    900: ['Intensif', '≈ 90 révisions, avant un voyage en Moldavie'],
  }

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
    downloadBackup(await exportAll(__APP_VERSION__))
    exported = true
  }
  async function onInstall() {
    if (install.available) {
      const ok = await promptInstall()
      installMsg = ok ? '' : 'Installation annulée. Tu pourras la faire plus tard depuis le menu du navigateur.'
    } else {
      installMsg = 'Dans Chrome : menu ⋮, puis « Installer l’application ». Si tu ne vois que « Ajouter à l’écran d’accueil », choisis « Installer » et pas « Créer un raccourci ».'
    }
  }

  async function finish() {
    if (!testOnly) await finishOnboarding()
    close()
  }
  function close() {
    onboarding.open = false
    go(testOnly ? 'profil' : 'accueil')
  }
</script>

{#if step === 'o4'}
  <PlacementTest onDone={testDone} />
{:else if step === 'o5' && result}
  <PlacementResult {result} dots={testOnly ? null : index} onNext={() => (testOnly ? close() : next('o6'))} onSkip={() => (testOnly ? close() : next('o6'))} />
{:else}
  <div class="ob">
    <div class="ob-top">
      <div class="ob-dots" role="img" aria-label="Étape {index + 1} sur 6">
        {#each ORDER as _, i}<span class:on={i <= index} class:cur={i === index}></span>{/each}
      </div>
      {#if step !== 'o1'}
        <button class="ob-skip" onclick={() => (step === 'o6' ? finish() : next())}>Passer</button>
      {/if}
    </div>

    {#if step === 'o1'}
      <div class="o1">
        <Cigogne humeur="contente" taille={150} />
        <span lang="ro" class="ob-kicker ro-hello">Bună! Eu sunt Barza.</span>
        <h1>Salut ! Je suis Barza, ta cigogne de voyage.</h1>
        <p class="muted">On va pratiquer le roumain de tous les jours, celui de la famille et des voyages en Moldavie.</p>
      </div>
      <div class="ob-fill"></div>
      <div class="ob-box notes">
        <span><b>La voix</b> a l'accent roumain standard, pas l'accent moldave.</span>
        <span><span class="md-badge">MD</span> marque les mots et usages propres à la Moldavie.</span>
      </div>
      <div class="ob-cta"><button class="btn block" onclick={() => next()}>Commencer</button></div>

    {:else if step === 'o2'}
      <div class="ob-head">
        <h1>Vérifions la voix</h1>
        <p>Appuie sur le haut-parleur. Tu devrais entendre une phrase en roumain.</p>
      </div>
      <div class="speaker">
        <button class="spk" aria-label="Écouter la phrase" onclick={() => speakRo(PHRASE)} disabled={!canSpeak()}>
          <SonIcone size={44} />
        </button>
        <span lang="ro" class="phrase">{PHRASE}</span>
        <span class="muted">Bienvenue en Moldavie !</span>
      </div>
      {#if voices && voices.length > 1}
        <label class="voice-pick">
          <span class="muted">Voix roumaine</span>
          <select value={voiceURI} onchange={(e) => pickVoice(e.currentTarget.value)}>
            {#each voices as v}<option value={v.voiceURI}>{v.name}</option>{/each}
          </select>
        </label>
      {/if}
      {#if showHelp}
        <div class="ob-box help" role="note">
          {#if voices && !voices.length}<p><b>Aucune voix roumaine trouvée sur ce téléphone.</b></p>{/if}
          <p class="muted">Pour l'installer sur Android (les noms varient selon le modèle) :</p>
          <ol>
            <li>Paramètres, puis Système (ou Accessibilité), puis <b>Synthèse vocale</b>.</li>
            <li>Moteur préféré : <b>Services vocaux Google</b>.</li>
            <li>Roue dentée, <b>Installer les données vocales</b>, puis <b>Română</b> : télécharger.</li>
            <li>Reviens ici et touche « Réessayer ».</li>
          </ol>
          <button class="btn secondary block" onclick={() => { voices = null; detectVoices().then(() => speakRo(PHRASE)) }}>Réessayer</button>
        </div>
      {/if}
      <div class="ob-fill"></div>
      <div class="ob-cta">
        <button class="btn block" onclick={voiceOk}>Je l'entends bien</button>
        {#if !showHelp}
          <button class="btn secondary block" onclick={() => (showHelp = true)}>Je n'entends rien</button>
        {/if}
        <button class="ob-link" onclick={voiceLater}>Plus tard</button>
      </div>

    {:else if step === 'o3'}
      <div class="ob-head">
        <h1>Ton objectif du jour</h1>
        <p>{GOAL_UNIT.explication} Tu pourras le changer dans les réglages.</p>
      </div>
      <div class="goals" role="radiogroup" aria-label="Objectif du jour">
        {#each GOAL_CHOICES as g}
          <label class="goal" class:sel={goal === g}>
            <input type="radio" name="goal" value={g} bind:group={goal} />
            <span class="radio" aria-hidden="true"></span>
            <span class="txt">
              <span class="t">{GOALS[g][0]}{#if g === RECOMMENDED_GOAL}<span class="reco">conseillé</span>{/if}</span>
              <span class="d">{GOALS[g][1]}</span>
            </span>
            <span class="n">{g}<span class="sr">{GOAL_UNIT.court}</span></span>
          </label>
        {/each}
      </div>
      <div class="ob-cta"><button class="btn block" onclick={goalDone}>Continuer</button></div>

    {:else if step === 'o6'}
      <div class="ob-head">
        <h1>Garder ta progression</h1>
        <p>Tout reste sur ton téléphone, sans compte. Trois réglages pour ne jamais rien perdre.</p>
      </div>
      <div class="checks">
        <div class="row">
          <span class="tick" class:ok={persisted} aria-hidden="true">{#if persisted}✓{/if}</span>
          <div>
            <span class="t">{persisted ? 'Stockage durable activé' : persisted === false ? 'Stockage durable refusé' : 'Stockage durable…'}</span>
            <span class="d">
              {#if persisted === false}
                Le navigateur l'accorde souvent une fois l'app installée. Exporte une sauvegarde en attendant.
              {:else}
                Android ne videra pas tes données pour faire de la place.
              {/if}
            </span>
            {#if persisted === false}
              <button class="mini" onclick={async () => (persisted = await requestPersistence())}>Redemander</button>
            {/if}
          </div>
        </div>
        <div class="row">
          <span class="tick" class:ok={exported} aria-hidden="true">{#if exported}✓{/if}</span>
          <div>
            <span class="t">Sauvegarde exportée</span>
            <span class="d">Un fichier JSON à garder dans ton Drive ou tes fichiers. Tu pourras le réimporter à tout moment.</span>
            <button class="mini" onclick={onExport}>{exported ? 'Exporter à nouveau' : 'Exporter maintenant'}</button>
          </div>
        </div>
        <div class="row">
          <span class="tick" class:ok={install.installed} aria-hidden="true">{#if install.installed}✓{/if}</span>
          <div>
            <span class="t">App sur l'écran d'accueil</span>
            <span class="d">{install.installed ? 'Barza est installée : elle s’ouvre comme une vraie app, même hors ligne.' : 'Pour l’ouvrir comme une vraie app, même hors ligne.'}</span>
            {#if !install.installed}<button class="mini" onclick={onInstall}>Installer Barza</button>{/if}
            {#if installMsg}<span class="d">{installMsg}</span>{/if}
          </div>
        </div>
      </div>
      <div class="ob-fill"></div>
      <div class="ob-cta"><button class="btn block" onclick={finish}>C'est parti !</button></div>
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
