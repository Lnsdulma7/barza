<script lang="ts">
  // Barre du haut de l'accueil : langue et niveau, série, cœurs, gels, Plus. Avec l'abonnement (demande de Léo, 2026-12-26) elle devient
  // une barre violette pleine, « Plus activé », entourée de ceintures où tournent des étoiles. La première fois, elle se découvre.
  import { onDestroy, onMount, tick } from 'svelte'
  import { t } from '../../i18n'
  import { tSplit } from '../../i18n/helpers'
  import type { LangCode } from '../../engine/langs'
  import { FLAGS } from '../flags'
  import { GIVRE } from '../xp/store'
  import { hhmm, objetIcon } from '../coeurs/store'
  import { reducedMotion } from '../fx/confetti'
  import { abonnement, barreDecouverte } from '../plus/actif.svelte'
  import Plus from '../Plus.svelte'
  import Ceinture from './Ceinture.svelte'
  import { apresPages, eclats } from './anim'
  import { jouer } from './sons'

  let { cible, niveau, serie, coeurs, gele = false }: {
    cible: LangCode
    niveau: string
    serie?: { jours: number; gels: number }
    coeurs?: { count: number; nextAt?: Date }
    /** Entre le gel et le dégel : la flamme dort sous la glace. */
    gele?: boolean
  } = $props()

  /** Durée de la découverte (voir les délais dans le style) ; l'accueil attend sa fin avant de s'animer. */
  const DECOUVERTE_MS = 3000
  const ECLATS_MS = 750
  const CEINTURES_MS = 1150
  const VIOLETS = ['#7c4dcc', '#b48ce6', '#d2b8ff', '#f2c14e']

  // « avant » : la barre a encore son ancien aspect, juste avant de se transformer sous les yeux.
  let phase = $state<'avant' | 'decouverte' | 'posee'>(abonnement.actif && abonnement.aDecouvrir && !reducedMotion() ? 'avant' : 'posee')
  let barre = $state<HTMLElement>()
  const [avantPlus, apresPlus] = tSplit('plus.actif', 'plus')
  let demontee = false
  const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms))

  /** Les étoiles partent vite puis prennent leur allure de croisière. */
  function lancerEtoiles() {
    const tours = barre?.getAnimations({ subtree: true }).filter((a) => a instanceof CSSAnimation && a.animationName.includes('ceinture-')) ?? []
    const debut = performance.now()
    const VITE = 9, RALENTI_MS = 2200
    const tic = (now: number) => {
      const k = Math.min(1, (now - debut) / RALENTI_MS)
      for (const a of tours) a.playbackRate = 1 + (VITE - 1) * (1 - k) ** 2
      if (k < 1 && !demontee) requestAnimationFrame(tic)
    }
    requestAnimationFrame(tic)
  }

  /** Les compteurs se recentrent dans la nouvelle barre : ils y glissent au lieu de sauter. */
  async function transformer() {
    const blocs = [...(barre?.querySelectorAll<HTMLElement>('.langue, .pills') ?? [])]
    const departs = blocs.map((b) => b.getBoundingClientRect().left)
    phase = 'decouverte'
    await tick()
    blocs.forEach((b, i) => b.animate([{ transform: `translateX(${departs[i] - b.getBoundingClientRect().left}px)` }, { transform: 'none' }], { duration: 750, easing: 'cubic-bezier(.5,0,.2,1)' }))
  }

  async function decouvrir() {
    if (!abonnement.actif || !abonnement.aDecouvrir) return
    if (phase === 'posee') return barreDecouverte()
    await apresPages()
    if (demontee) return
    barreDecouverte()
    void transformer()
    void jouer('emerveil', [12, 40, 18])
    await wait(ECLATS_MS)
    if (demontee || !barre) return
    eclats(barre.getBoundingClientRect(), 22, VIOLETS, 120)
    await wait(CEINTURES_MS - ECLATS_MS)
    if (demontee) return
    lancerEtoiles()
    await wait(DECOUVERTE_MS - CEINTURES_MS)
    if (!demontee) phase = 'posee'
  }
  let finie: Promise<void> = Promise.resolve()
  onMount(() => { finie = decouvrir() })
  onDestroy(() => { demontee = true })
  /** Se résout quand la découverte est finie (tout de suite s'il n'y en a pas). */
  export const prete = () => finie

  let active = $derived(abonnement.actif && phase !== 'avant')
</script>

<div class="barre" class:abonne={abonnement.actif} class:active class:decouverte={phase === 'decouverte'} bind:this={barre}>
  {#if active}
    <span class="fond" aria-hidden="true"></span>
  {/if}
  <span class="langue" role="img" aria-label={t('accueil.langueApprise', { langue: t(`langues.${cible}`), niveau })}>
    <span class="drapeau">{@html FLAGS[cible]}</span>
    <span class="niv">{niveau}</span>
  </span>
  {#if active}<Ceinture n={0} />{/if}
  {#if serie}
    <div class="pills">
      <a class="pill" href="#/accueil/calendrier" aria-label={t(gele ? 'accueil.serie.ouvrirGelee' : 'accueil.serie.ouvrir', { n: serie.jours })}>
        <svg class:gele width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="var(--flamme)" d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"/><path fill="var(--flamme-coeur)" d="M12 11c.6 2 3 3 3 6a3 3 0 0 1-6 0c0-1.5 1-2.5 1.5-3 .2 1 .8 1.5 1.5 1.5 0-2-.6-3 0-4.5z"/></svg>{serie.jours}
      </a>
      {#if coeurs}
        <a class="pill" href="#/profil/coeurs" aria-label={coeurs.nextAt ? t('accueil.coeurs.ouvrirProchain', { n: coeurs.count, heure: hhmm(coeurs.nextAt) }) : t('accueil.coeurs.ouvrir', { n: coeurs.count })}>
          <img src={objetIcon(coeurs.count > 0 ? 'coeur' : 'coeur-vide')} alt="" width="16" height="16" class="px" />{coeurs.count}
        </a>
      {/if}
      <button class="pill gelp" class:vide={serie.gels === 0} data-gel type="button" aria-label={t('accueil.gels', { n: serie.gels })}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>{serie.gels}
      </button>
    </div>
  {/if}
  {#if active}
    <Ceinture n={1} />
    <a class="plus" href="#/accueil/plus"><span class="actif">{avantPlus}{t('plus.etiquette')}<span class="mot">{apresPlus}</span></span></a>
    <span class="bout"><Ceinture n={2} /></span>
  {:else}
    <a class="plus" href="#/accueil/plus" aria-label={t('plus.ouvrir')}><Plus taille="15px" /></a>
  {/if}
</div>

<style>
  .barre { --violet: #7c4dcc; position: relative; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding-top: 2px; min-height: 44px; }
  .langue { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; padding: 0 12px; border-radius: 999px; background: var(--surface); color: var(--text); font-size: 15px; }
  .drapeau { display: flex; width: 22px; height: 16px; border-radius: 3px; overflow: hidden; box-shadow: 0 0 0 1px color-mix(in srgb, var(--text) 18%, transparent); }
  .drapeau :global(svg) { width: 100%; height: 100%; }
  .niv { font-size: 12px; font-weight: 800; background: color-mix(in srgb, var(--juste) 18%, transparent); color: var(--juste); border-radius: 6px; padding: 2px 6px; }
  /* Feu, cœur et glace collés à droite, la langue reste à gauche. */
  .pills { display: flex; gap: 8px; flex: none; margin-left: auto; }
  .pill { display: flex; align-items: center; gap: 4px; background: transparent; border: 0; border-radius: 999px; padding: 6px 4px; font-weight: 700; font-size: 14px; }
  a.pill { color: var(--text); text-decoration: none; min-height: 36px; }
  .pill svg.gele { filter: hue-rotate(170deg) saturate(.5) brightness(1.2); }
  .gelp { color: var(--text); font-family: inherit; cursor: pointer; }
  .gelp.vide { opacity: .5; }
  .px { image-rendering: pixelated; }
  .plus { text-decoration: none; min-width: 44px; height: 44px; flex: none; display: grid; place-items: center; transition: transform .08s, opacity .08s; }
  .plus:active { transform: scale(.9); opacity: .7; }

  /* Même hauteur avant et après la découverte : la page ne bouge pas. */
  .barre.abonne { min-height: 48px; margin: 4px 0; padding-top: 0; }
  /* Abonnement en cours : barre pleine, du violet de l'étiquette « Plus » posé sur le fond de l'app. */
  .barre.active { --fond: color-mix(in srgb, var(--violet) 18%, var(--bg)); --ceinture: color-mix(in srgb, var(--violet) 72%, var(--text)); --etoile: color-mix(in srgb, var(--violet) 88%, var(--text)); padding: 0 14px; gap: 4px; isolation: isolate; }
  /* Décalées pour que le trait avant, et non le centre de l'ellipse, tombe au milieu du vide entre deux blocs. */
  .active > :global(.ceinture) { margin: 0 -10px 0 10px; }
  .active .pills + :global(.ceinture) { margin: 0 8px 0 -8px; }
  /* La dernière ceinture serre l'extrémité droite, là où la barre s'arrondit. */
  .bout { position: absolute; right: 9px; top: 50%; }
  .fond { position: absolute; z-index: 0; inset: 0; border-radius: 999px; background: var(--fond); overflow: hidden; }
  /* Halo de la couleur de la barre : les ceintures s'effacent autour des lettres au lieu de les barrer. */
  .active .langue, .active .pills, .active .plus { position: relative; z-index: 2; text-shadow: 0 0 2px var(--fond), 0 0 2px var(--fond), 0 0 3px var(--fond), 0 0 4px var(--fond), 0 0 5px var(--fond), 0 0 6px var(--fond); }
  .active .langue { background: none; padding: 0; }
  .active .niv { background: none; padding: 0; font-size: 14px; color: var(--text); }
  .active .pills { gap: 6px; margin: 0; }
  /* Le bleu givre et l'état « vide » restent lisibles sur le violet. */
  .active .gelp.vide { opacity: .8; }
  .active .gelp svg { stroke: color-mix(in srgb, #3f9fd6 75%, var(--text)); }
  @media (max-width: 340px) { .barre.active { padding: 0 10px; } .active .pills { gap: 2px; } }
  .actif { display: inline-flex; font-size: 14px; font-weight: 800; white-space: pre; color: color-mix(in srgb, var(--violet) 65%, var(--text)); }

  /* Découverte (3 s) : le violet part de « Plus » et remplit la barre, « activé » s'ouvre, un reflet passe, puis les ceintures se posent. */
  .decouverte { animation: barre-rebond .7s .55s cubic-bezier(.3,.8,.3,1); }
  .decouverte .fond { animation: barre-remplir .75s cubic-bezier(.5,0,.2,1) backwards; }
  .decouverte .fond::after { content: ''; position: absolute; inset: 0 auto 0 0; width: 34%; background: linear-gradient(100deg, transparent, rgba(255,255,255,.6), transparent); animation: barre-reflet .9s .7s cubic-bezier(.5,0,.3,1) both; }
  .decouverte .langue::before { content: ''; position: absolute; z-index: -1; inset: 0 -14px; border-radius: 999px; background: var(--surface); animation: barre-pastille .5s both; }
  .decouverte .mot { overflow: hidden; animation: barre-mot .5s .5s cubic-bezier(.3,.8,.3,1) backwards; }
  .decouverte :global(.ceinture .moitie) { animation: barre-ceinture .7s calc(1.15s + var(--i) * .28s) cubic-bezier(.2,.9,.3,1.15) backwards; }
  @keyframes barre-remplir { from { clip-path: inset(6px 6px 6px calc(100% - 60px) round 999px); } to { clip-path: inset(0 0 0 0 round 999px); } }
  @keyframes barre-pastille { to { opacity: 0; } }
  @keyframes barre-rebond { 35% { transform: scale(1.035); } 70% { transform: scale(.99); } }
  @keyframes barre-reflet { from { transform: translateX(-110%) skewX(-18deg); } to { transform: translateX(320%) skewX(-18deg); } }
  @keyframes barre-mot { from { max-width: 0; opacity: 0; } to { max-width: 90px; opacity: 1; } }
  /* La ceinture arrive grande et se serre sur la barre. */
  @keyframes barre-ceinture { from { opacity: 0; transform: rotate(-40deg) scale(1.7); } 40% { opacity: 1; } to { opacity: 1; transform: none; } }
</style>
