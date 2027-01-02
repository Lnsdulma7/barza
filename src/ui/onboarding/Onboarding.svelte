<script lang="ts">
  import { t, type MessageKey } from '../../i18n'
  // Premier lancement (planche parcours4) : scène d'intro, langue, niveau ressenti, raisons, encouragement, rythme, ce que ça représente,
  // promesse, puis le test de niveau et son résultat. Toutes les étapes se passent. Rien ici ne touche aux cartes ni à l'historique.
  import './onboarding.css'
  import { onMount } from 'svelte'
  import PlacementTest from './PlacementTest.svelte'
  import { pauseOf, placementOf } from './placement-data'
  import Bravo from '../bravo/Bravo.svelte'
  import PlacementResult from './PlacementResult.svelte'
  import Priorites from './etapes/Priorites.svelte'
  import Pseudo from './etapes/Pseudo.svelte'
  import type { Priorite } from '../../engine/priorites'
  import Haut from './etapes/Haut.svelte'
  import Bulle from './etapes/Bulle.svelte'
  import Ressenti from './etapes/Ressenti.svelte'
  import Raisons from './etapes/Raisons.svelte'
  import Encouragement from './etapes/Encouragement.svelte'
  import Rythme from './etapes/Rythme.svelte'
  import Represente from './etapes/Represente.svelte'
  import Promesse from './etapes/Promesse.svelte'
  import Decouverte from './Decouverte.svelte'
  import Felicitations from './Felicitations.svelte'
  import { decouverteOf } from './decouverte-data'
  import type { Decouverte as ExerciceDecouverte } from '../../engine/decouverte'
  import type { NavCompte, PageCompte } from '../compte/nav'
  import Intro from '../intro/Intro.svelte'
  import { introDejaVue, marquerIntroVue } from '../intro/vue'
  import { chargerPromesse } from './scenes/promesse'
  import { chargerVulpita } from './scenes/vulpita'
  import { onboarding } from './state.svelte'
  import { go } from '../router.svelte'
  import { db, DEFAULT_PROFILE, requestPersistence } from '../../db/db'
  import { finishOnboarding, hasProgress, patchProfile, saveDailyMinutes, savePlacement, crediterTestEntree } from '../../db/onboarding'
  import { feterTest } from '../celebration/host.svelte'
  import { placementDepart, sansTest, startLevelFromRessenti, startsAtA1, type PlacementResult as Result, type Ressenti as RessentiNiveau } from '../../engine/placement'
  import { raisonsDuTest, type RaisonChoix } from '../../engine/parcours'
  import { DEFAULT_MINUTES, minutesFor, type Minutes } from '../../engine/minutes'
  import { dayKey } from '../../engine/xp'
  import LangTiles from '../LangTiles.svelte'
  import { getTargetLang, getUiLang, isLangCode, LANG_NAMES, LEARN_LANGS, UI_LANGS, type LangCode } from '../../engine/langs'
  import { changeTargetLang, changeUiLang } from '../../i18n/ui-lang'

  type Etape = 'langue' | 'ressenti' | 'raisons' | 'encour' | 'rythme' | 'represente' | 'promesse' | 'test' | 'decouverte' | 'felicit' | 'bravo' | 'resultat' | 'priorites' | 'pseudo'
  const testOnly = onboarding.mode === 'test'

  // Langue apprise choisie à la première étape (appliquée à la fin : changer de langue recharge l'appli).
  const SAVED_TARGET = 'storklang.ob.target'
  const savedTarget = sessionStorage.getItem(SAVED_TARGET)
  let chosenTarget = $state<LangCode>(isLangCode(savedTarget) && LEARN_LANGS.some((l) => l.code === savedTarget) ? savedTarget : getTargetLang())
  let uiOpen = $state(false)
  /** Le même parcours pour toutes les langues : la barre d'étapes ne change pas quand on touche une langue. */
  const ORDER: Etape[] = ['langue', 'ressenti', 'raisons', 'encour', 'rythme', 'represente', 'promesse']

  /** Barza se présente d'abord (une seule fois), puis le parcours commence. */
  let intro = $state(!testOnly && !introDejaVue())
  /** « J'ai déjà un compte » à la fin de la scène : les pages du compte, puis le parcours normal. La flèche ramène à la scène. */
  let pageCompte = $state<PageCompte>()
  const navCompte: NavCompte = {
    aller: (page) => { window.scrollTo(0, 0); pageCompte = page },
    sortir: () => (pageCompte = undefined),
    fini: () => { marquerIntroVue(); intro = false; pageCompte = undefined },
    premier: true,
  }
  let etape = $state<Etape>(testOnly ? 'test' : 'langue')
  let index = $derived(ORDER.indexOf(etape))
  let result = $state<Result | null>(null)

  let ressenti = $state<RessentiNiveau | undefined>(undefined)
  let raisons = $state<RaisonChoix[]>([])
  let minutes = $state<Minutes>(DEFAULT_MINUTES)
  let priorites = $state<Priorite[]>([])
  let pseudo = $state('')
  /** Le « Refaire le test » du Profil attend d'avoir relu le niveau ressenti et les raisons déjà enregistrés. */
  let pret = $state(!testOnly)
  /** Y a-t-il déjà de la progression ? Alors le rythme choisi ne change rien au jour en cours (il s'applique dès demain). */
  let dejaProgresse = $state(false)
  let reprise = $state<Record<string, import('../../engine/placement').Outcome> | undefined>(undefined)

  onMount(async () => {
    const [profile, progress] = await Promise.all([db.profile.get('me'), hasProgress()])
    dejaProgresse = progress
    if (progress && profile) minutes = minutesFor({ ...DEFAULT_PROFILE, ...profile }, dayKey(new Date()))
    if (profile?.ressenti !== undefined) ressenti = profile.ressenti
    if (profile?.raisons) raisons = profile.raisons
    if (profile?.priorites) priorites = profile.priorites
    if (profile?.prenom) pseudo = profile.prenom
    if (profile?.testEnPause) reprise = await pauseOf(chosenTarget, profile.testEnPause)
    pret = true
  })

  /** Deux scènes en images arrivent en fin de parcours : on les demande un peu avant, le cache du navigateur les rend ensuite aussitôt. */
  const AVANT_SCENE: Partial<Record<Etape, () => Promise<unknown>>> = { encour: chargerPromesse, promesse: chargerVulpita }

  function suite() {
    window.scrollTo(0, 0)
    const apres = ORDER[index + 1]
    // « Jamais pratiqué » : pas de test de niveau, on enregistre le point de départ et on passe aux priorités.
    if (!apres && !testOnly && sansTest(ressenti)) return void premiersMots()
    etape = apres ?? 'test'
    // Sans réseau, la page a son image de secours : rien à signaler ici.
    AVANT_SCENE[etape]?.().catch(() => undefined)
  }
  /** Les premiers mots (3 à découvrir, 3 questions), puis la page de félicitations ; sans pack pour cette langue, on passe directement aux priorités. */
  let premiers = $state<ExerciceDecouverte | null>(null)
  /** Les premiers mots sont allés jusqu'au bout : seulement alors la série du jour est validée (quitter en route ne crédite rien). */
  let premiersFaits = false
  async function premiersMots() {
    premiers = await decouverteOf(chosenTarget).catch(() => null)
    if (premiers) etape = 'decouverte'
    else await sansTestFin()
  }
  async function sansTestFin() {
    await savePlacement(placementDepart(), chosenTarget)
    await patchProfile({ testEnPause: undefined })
    etape = 'priorites'
  }
  function retour() {
    window.scrollTo(0, 0)
    if (index <= 0) void terminer()
    else etape = ORDER[index - 1]
  }

  async function validerRessenti() {
    if (ressenti !== undefined) await patchProfile({ ressenti })
    suite()
  }
  async function validerRaisons() {
    await patchProfile({ raisons: $state.snapshot(raisons) })
    suite()
  }
  async function validerRythme() {
    await saveDailyMinutes(minutes, { immediate: !testOnly && !dejaProgresse })
    suite()
  }

  /** Test mis en pause pendant ce parcours : ses réponses sont pour la langue choisie, on les garde. */
  let misEnPause = false

  async function testFini(r: Result | null) {
    if (!r) {
      misEnPause = true
      return testOnly ? close() : void terminer()
    }
    result = r
    await savePlacement(r, chosenTarget)
    await patchProfile({ testEnPause: undefined })
    etape = 'bravo'
  }

  /** Le bouton du résultat prend la place de celui de « Bravo ! » : un double appui ne doit pas fermer le résultat à peine affiché. */
  const DOUBLE_APPUI = 400
  let resultatDepuis = 0
  function montrerResultat() {
    window.scrollTo(0, 0)
    etape = 'resultat'
    resultatDepuis = performance.now()
  }
  function quitterResultat() {
    if (performance.now() - resultatDepuis <= DOUBLE_APPUI) return
    window.scrollTo(0, 0)
    etape = 'priorites'
  }
  async function validerPriorites() {
    await patchProfile({ priorites: $state.snapshot(priorites) })
    window.scrollTo(0, 0)
    etape = 'pseudo'
  }
  /** Dernière page : le pseudo (facultatif), puis la fin du parcours et l'animation de la série. */
  async function validerPseudo() {
    const p = pseudo.trim()
    if (p) await patchProfile({ prenom: p })
    await terminer()
  }

  /** Fin du parcours, terminé ou passé (✕ de la première étape) : il ne s'affichera plus, la langue choisie s'applique. */
  async function terminer() {
    if (testOnly) {
      await crediterSiTestFini()
      return close()
    }
    await finishOnboarding()
    await crediterSiTestFini()
    // Stockage durable demandé sans bruit : la sauvegarde exportée reste dans Profil > Réglages.
    requestPersistence().catch(() => undefined)
    if (chosenTarget !== getTargetLang()) {
      // Un test en pause plus ancien appartient à la langue qu'on quitte.
      if (!misEnPause) await patchProfile({ testEnPause: undefined })
      return changeTargetLang(chosenTarget)
    }
    close()
  }
  /** Premier test terminé : la série du jour est validée (une seule fois), on montre la page de série juste après. */
  async function crediterSiTestFini() {
    if ((result || (!testOnly && sansTest(ressenti) && premiersFaits)) && (await crediterTestEntree())) feterTest()
  }
  function close() {
    onboarding.open = false
    go(testOnly ? 'profil' : 'accueil')
  }
  let langue = $derived(t(`langues.${chosenTarget}` as MessageKey))
</script>

{#if intro}<Intro onfin={() => (intro = false)} oncompte={() => (pageCompte = 'connexion')} couverte={!!pageCompte} />{/if}

{#if pageCompte}
  <div class="ob">{#await import('../compte/Compte.svelte') then m}{#key pageCompte}<m.default page={pageCompte} nav={navCompte} />{/key}{/await}</div>
{:else if !pret || intro}
  <div class="ob"></div>
{:else if etape === 'test'}
  {#await placementOf(chosenTarget) then test}<PlacementTest {test} onDone={testFini} {reprise} lang={chosenTarget} startLevel={ressenti !== undefined ? startLevelFromRessenti(ressenti, chosenTarget) : startsAtA1(chosenTarget) ? 'A1' : 'B1'} raisons={raisonsDuTest(raisons)} />{/await}
{:else if etape === 'decouverte' && premiers}
  <Decouverte exercice={premiers} lang={chosenTarget} onfin={() => { window.scrollTo(0, 0); premiersFaits = true; etape = 'felicit' }} onquitter={() => void sansTestFin()} />
{:else if etape === 'felicit' && premiers}
  <Felicitations mots={premiers.mots} lang={chosenTarget} {langue} onsuite={() => void sansTestFin()} />
{:else if etape === 'bravo'}
  <Bravo onfin={montrerResultat} />
{:else if etape === 'resultat' && result}
  <PlacementResult {result} {ressenti} lang={chosenTarget} onNext={quitterResultat} />
{:else if etape === 'priorites'}
  <Priorites bind:valeur={priorites} onsuite={validerPriorites} />
{:else if etape === 'pseudo'}
  <Pseudo bind:valeur={pseudo} onsuite={validerPseudo} />
{:else if etape === 'ressenti'}
  <Ressenti etape={index + 1} total={ORDER.length} bind:valeur={ressenti} {langue} onretour={retour} onsuite={validerRessenti} />
{:else if etape === 'raisons'}
  <Raisons etape={index + 1} total={ORDER.length} bind:valeur={raisons} {langue} onretour={retour} onsuite={validerRaisons} />
{:else if etape === 'encour'}
  <Encouragement etape={index + 1} total={ORDER.length} {raisons} onretour={retour} onsuite={suite} />
{:else if etape === 'rythme'}
  <Rythme etape={index + 1} total={ORDER.length} bind:valeur={minutes} onretour={retour} onsuite={validerRythme} />
{:else if etape === 'represente'}
  <Represente etape={index + 1} total={ORDER.length} {minutes} onretour={retour} onsuite={suite} />
{:else if etape === 'promesse'}
  <Promesse etape={index + 1} total={ORDER.length} {raisons} ressenti={ressenti ?? 1} onretour={retour} onsuite={suite} />
{:else}
  <div class="ob">
    <Haut etape={1} total={ORDER.length} onretour={retour} />
    <Bulle texte={t('premiereLangue.titre')} />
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
    <div class="ob-cta"><button class="btn block" onclick={suite}>{t('parcours.continuer')}</button></div>
  </div>
{/if}
