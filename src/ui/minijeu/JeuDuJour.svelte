<script lang="ts">
  // Jeu du jour (v0.13.1, lot 14 VALIDÉ le 2026-12-11) : consigne (J1), partie (J2 / J4-J5), fin (J3 / J6).
  // Vendange et Marché alternent un jour sur deux. Victoire = +2 cœurs une fois par jour, même au-delà de 5.
  // Rejouable sans limite ; jamais de cœur perdu ; ni XP ni lei.
  import { t } from '../../i18n'
  import { getTargetLang, quoted } from '../../engine/langs'
  import { vulpitaDit } from '../../engine/vulpita-phrases'
  import { loadReviewContext } from '../../db/review-data'
  import { winMinigame } from '../../db/hearts-data'
  import { winTrophee, type TropheeUp } from '../../db/trophees-data'
  import { aLaVendange, gameFor,  MARCHE_CLIENTS, MARCHE_GOAL, ruleOfDay, VENDANGE_GOAL, VENDANGE_MAX_ERRORS, type MiniGame } from '../../engine/minijeu'
  import { dayKey } from '../../engine/xp'
  import type { CardItem } from '../../engine/packs'
  import { go } from '../router.svelte'
  import { silentLive } from '../silent'
  import { feedback } from '../sfx'
  import { objetIcon } from '../coeurs/store'
  import { jeuIcon, type Retenir } from './assets'
  import VulpScene from './VulpScene.svelte'
  import { heartsLive } from '../coeurs/store'
  import { minigameAvailable } from '../../engine/hearts'
  import Vendange from './Vendange.svelte'
  import Marche from './Marche.svelte'
  import Fin from './Fin.svelte'
  import TableauNombres from './TableauNombres.svelte'
  import { onMount, untrack } from 'svelte'
  import { useMiniMusic } from '../miniMusic'
  import { speakTarget } from '../speech'
  import { getPalier, winPalier } from '../../db/palier-data'
  import { palierLabel, type Palier } from '../../engine/palier'

  let { force }: { force?: string } = $props()
  useMiniMusic('hora')

  const today = dayKey(new Date())
  // Écran recréé à chaque changement d'adresse ({#key}) : le jeu est fixé à l'ouverture.
  const game: MiniGame = untrack(() => ((force === 'vendange' && aLaVendange()) || force === 'marche' ? force : gameFor(today, false)))
  const rule = ruleOfDay(today)
  const lendemain = new Date()
  lendemain.setDate(lendemain.getDate() + 1)
  const silent = silentLive()
  let other = $derived(gameFor(dayKey(lendemain), !!$silent) === 'marche' ? t('jeuDuJour.demainMarche') : t('jeuDuJour.demainVendange'))

  let phase = $state<'consigne' | 'jeu' | 'fin'>('consigne')
  let round = $state(0)
  let items = $state<Map<string, CardItem>>()
  let result = $state<{ won: boolean; gained: boolean; sub: string; retenir: Retenir[] }>()

  // Palier de difficulté (choix de Léo, 2026-12-18) : 4 paliers, on monte après 2 victoires, jamais de descente.
  let palier = $state<Palier>(2)
  let palierReady = $state(false)
  const loadPalier = () => getPalier(game).then((r) => { palier = r.palier; palierReady = true })
  void loadPalier()

  // Les mots ne servent qu'à la vendange, et le chargement (cartes, packs) attend la fin de l'entrée dans la page : pas de saccade à l'ouverture.
  onMount(() => {
    if (game !== 'vendange') return
    const t = setTimeout(() => void loadReviewContext().then((c) => (items = c.items)), 350)
    return () => clearTimeout(t)
  })

  function start() {
    round += 1
    phase = 'jeu'
  }

  let ups = $state<TropheeUp[]>([])
  async function end(r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) {
    let gained = false
    ups = []
    let sub = r.sub
    if (r.won) {
      gained = (await winMinigame()).gained
      ups = await winTrophee(game, !!r.parfait)
      const p = await winPalier(game)
      if (p.after > p.before) sub += ` · ${t('jeuDuJour.palierDebloque', { palier: palierLabel(p.after) })}`
    }
    await loadPalier()
    feedback(r.won ? 'victoire' : 'fin')
    result = { ...r, gained, sub }
    phase = 'fin'
  }

  const quit = () => go('accueil')

  // v0.16.3 : Vulpita accueille avec son petit cri et un bond de joie (on arrive ici d'un toucher, le son peut jouer).
  // Jeu du jour déjà gagné : Vulpita est rentrée au terrier (choix F2 de Léo), la page est fermée jusqu'à demain.
  const hearts = heartsLive
  let fait = $derived(!!$hearts && !minigameAvailable($hearts.state, today))
  // Vulpita récite sa phrase d'accroche à l'oral, comme l'allié du jeu bonus (500 ms après l'arrivée).
  const accroche = game === 'vendange' ? rule.ro : vulpitaDit('stand')
  onMount(() => {
    void feedback('vulpita')
    setTimeout(() => speakTarget(accroche), 500)
  })
  let tableau = $state(false)
</script>

{#if phase === 'jeu'}
  {#key round}
    {#if game === 'vendange' && items}
      <Vendange {rule} {items} {palier} onend={end} onquit={quit} />
    {:else if game === 'marche'}
      <Marche {palier} onend={end} onquit={quit} />
    {/if}
  {/key}
{:else if phase === 'fin' && result}
  <Fin {ups} won={result.won} gained={result.gained} label={game === 'vendange' ? t('carteJeu.vendange') : t('carteJeu.marche')} sub={result.sub} retenir={result.retenir} demain={other} onagain={start} onclose={quit} />
{:else}
  <section class="cons">
    <div class="top-bar">
      <button class="close" aria-label={t('jeuDuJour.quitter')} onclick={quit}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
      </button>
    </div>
    <!-- Attend les cœurs : sans cela, Vulpita éveillée apparaîtrait un instant quand le jeu est déjà fait. -->
    <div class="scene">{#if $hearts}<VulpScene ferme={fait} />{/if}</div>
    <div class="head">
      {#if game === 'vendange'}
        <span class="label">{t('jeuDuJour.jeuDuJourFait', { nom: t('carteJeu.vendange') })}{fait ? ` · ${t('jeuDuJour.fait')}` : ''}</span>
        <h1>{rule.title}</h1>
        <span lang={getTargetLang()} class="muted s15">{quoted(fait ? vulpitaDit('fini') : rule.ro)}</span>
      {:else}
        <span class="label">{t('jeuDuJour.jeuDuJourFait', { nom: t('carteJeu.marche') })}{fait ? ` · ${t('jeuDuJour.fait')}` : ''}</span>
        <h1>{t('jeuDuJour.titreMarche')}</h1>
        <span lang={getTargetLang()} class="muted s15">{quoted(fait ? vulpitaDit('fini') : vulpitaDit('stand'))}</span>
      {/if}
      {#if fait}<span class="muted s13">{t('jeuDuJour.finiAujourdhui')}</span>{/if}
    </div>
    <div class="card rules">
      {#if game === 'vendange'}
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('grappe')} alt="" width="24" height="24" /></span><span><b>{t('jeuDuJour.toucheGrappes', { mot: rule.adj })}</b> (<span lang={getTargetLang()}>{rule.sample}</span>){t('jeuDuJour.laisseAutres')}</span></div>
        <div class="r"><span class="ic"><b class="big">60</b></span><span>{t('jeuDuJour.soixante')}</span></div>
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('panier')} alt="" width="24" height="24" /></span><span><b>{t('jeuDuJour.grappesGoal', { n: VENDANGE_GOAL })}</b> {t('jeuDuJour.pourGagner', { max: VENDANGE_MAX_ERRORS })}</span></div>
      {:else}
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('billet')} alt="" width="24" height="24" /></span><span>{t('jeuDuJour.annonce')} <b>{t('jeuDuJour.enLettres')}</b>{t('jeuDuJour.ecoute')}</span></div>
        <div class="r"><span class="ic"><img class="px" src={jeuIcon('piece')} alt="" width="24" height="24" /></span><span>{t('jeuDuJour.rends')}</span></div>
        <div class="r"><span class="ic"><b class="big">{MARCHE_CLIENTS}</b></span><span><b>{t('jeuDuJour.clients', { n: MARCHE_CLIENTS })}</b>, {t('jeuDuJour.ilEnFaut', { goal: MARCHE_GOAL })}</span></div>
      {/if}
      <div class="r last"><span class="ic"><img class="px" src={objetIcon('coeur')} alt="" width="24" height="24" /></span><span><b>{t('jeuDuJour.plusUnCoeur')}</b> {t('jeuDuJour.siTuGagnes')}</span></div>
    </div>
    {#if game === 'marche'}
      <button class="tab-link" onclick={() => (tableau = true)}>{t('jeuDuJour.reviser')}</button>
    {/if}
    <div class="foot">
    {#if fait}
      <button class="btn block" disabled>{t('jeuDuJour.faitGagne')}</button>
      <p class="muted s13 demain">{other}</p>
    {:else}
      <button class="btn block braise" onclick={start} disabled={!palierReady || (game === 'vendange' && !items)}>{t('jeuDuJour.commencer')}</button>
    {/if}
    <button class="link" onclick={quit}>{fait ? t('jeuDuJour.retour') : t('jeuDuJour.plusTard')}</button>
    </div>
  </section>
{/if}

{#if tableau}<TableauNombres onclose={() => (tableau = false)} />{/if}

<style>
  .cons { display: flex; flex-direction: column; gap: 12px; }
  .top-bar { position: relative; z-index: 3; display: flex; justify-content: flex-end; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; margin: 2px 4px 0 0; background: radial-gradient(circle, rgb(255 252 244 / .92) 17.5px, transparent 18.5px); border: 0; padding: 0; cursor: pointer; }
  .close svg { stroke: #3a2a20; }
  /* La scène remonte sous la croix, posée sur un disque clair pour rester lisible à toute heure. */
  .scene { margin: -56px -2px 0; height: clamp(150px, calc(22dvh + 52px), 292px); }
  .scene :global(.vscene) { aspect-ratio: auto !important; height: 100%; }
  .demain { text-align: center; margin: 0; }
  .s13 { font-size: 13px; }
  .head { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; }
  h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .rules { padding: 2px 14px; }
  .r { display: flex; gap: 12px; align-items: center; padding: 8px 0; border-bottom: 1px solid var(--line); font-size: 14px; line-height: 1.4; }
  .r.last { border-bottom: 0; }
  .ic { width: 36px; height: 36px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .big { font-family: var(--font-title); font-size: 15px; }
  /* Pied collant : « Commencer » reste toujours à l'écran, sans défiler (demande de Léo, 2026-12-19). */
  .foot { position: sticky; bottom: 0; margin: auto -16px calc(-1 * var(--focus-pb, 16px)); padding: 10px 16px var(--focus-pb, 16px); display: flex; flex-direction: column; gap: 0; background: linear-gradient(to bottom, transparent, var(--bg) 14px); z-index: 4; }
  .px { image-rendering: pixelated; }
  .tab-link { align-self: center; background: none; border: 0; min-height: 44px; color: var(--text); font: inherit; font-size: 15px; font-weight: 600; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .link { min-height: 48px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .muted { color: var(--text-2); } .s15 { font-size: 15px; }
</style>
