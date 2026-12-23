<script lang="ts">
  // « Bravo ! » : très courte scène entre le test de niveau et son résultat (demande de Léo, 2026-12-23), au niveau de la scène d'intro.
  // Barza arrive en volant, fait un tour sur lui-même, nous félicite. Toucher l'écran pendant le vol va droit à la bulle.
  // Animations réduites : Barza est déjà là, bulle ouverte. Images absentes : on passe au résultat.
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'
  import { t } from '../../i18n'
  import Bulle from '../film/Bulle.svelte'
  import { Pellicule } from '../film/pellicule'
  import { borne, doux, FPS, pop } from '../film/temps'
  import { reducedMotion } from '../fx/confetti'
  import { Orchestre } from '../intro/orchestre'
  import { derouler, imageA, imageFixe, placeA } from './deroule'
  import { derriere, devant, etoiles } from './dessins'
  import { chargerImages, SEGMENTS } from './images'
  import { composer } from './sons'

  let { onfin }: { onfin: () => void } = $props()

  const TAILLE_IMAGE = 720
  /** Côté des images, en unités du modèle (caméra de anim_bravo.py). */
  const COTE = 7
  /** Attente maximale des images (réseau lent) : au-delà, on passe au résultat. */
  const ATTENTE_MAX = 3000
  /** Images décodées d'avance, et gardées en mémoire (la boucle en compte 24). */
  const AVANCE = 8
  const GARDEES = 36

  const deroule = derouler(SEGMENTS)
  const fixe = reducedMotion()
  const orchestre = new Orchestre(composer(deroule))

  /** L'horloge de la scène, en secondes ; `null` tant que les images ne sont pas prêtes. */
  let horloge = $state<number | null>(null)
  let toile = $state<HTMLCanvasElement>()
  let largeur = $state(390)
  let hauteur = $state(844)
  let unite = $state(60)
  let pellicule: Pellicule | undefined
  let finie = false

  let instant = $derived(horloge ?? 0)
  let demi = $derived(largeur / 2 / Math.max(1, unite))
  let bas = $derived((hauteur * 0.5) / Math.max(1, unite))
  let place = $derived(fixe ? { x: 0, y: 0, angle: 0 } : placeA(deroule, instant, demi, bas))
  let styleBulle = $derived.by(() => {
    if (fixe) return ''
    const ouverte = instant - deroule.bulle
    return `opacity: ${borne(ouverte / 0.08)}; transform: scale(${0.6 + 0.4 * pop(ouverte / 0.26)})`
  })
  let entreeBouton = $derived(fixe ? 1 : doux((instant - deroule.bouton) / 0.3))
  let boutonVisible = $derived(horloge !== null && entreeBouton > 0)

  const imageEn = (x: number) => (fixe ? imageFixe(SEGMENTS) : imageA(SEGMENTS, deroule, x))

  let dessinee = -1
  function dessiner(x: number) {
    if (!pellicule || !toile) return
    for (let k = 0; k <= AVANCE; k++) pellicule.prevoir(imageEn(x + k / FPS))
    // Le début de la bulle aussi : un toucher peut y sauter.
    if (x < deroule.bulle) for (let k = 0; k < 4; k++) pellicule.prevoir(imageEn(deroule.bulle + k / FPS))
    const numero = imageEn(x)
    const image = pellicule.image(numero)
    if (!image || numero === dessinee) return
    const ctx = toile.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, TAILLE_IMAGE, TAILLE_IMAGE)
    ctx.drawImage(image, 0, 0, TAILLE_IMAGE, TAILLE_IMAGE)
    dessinee = numero
  }

  function sauter() {
    if (horloge === null || fixe || horloge >= deroule.face) return
    horloge = deroule.face
    orchestre.avancer(deroule.face, true)
  }
  function terminer() {
    if (finie) return
    finie = true
    onfin()
  }

  function touche(e: KeyboardEvent) {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    if (boutonVisible) terminer()
    else sauter()
  }

  onMount(() => {
    const annuler = new AbortController()
    let trame = 0
    let demontee = false
    const limite = setTimeout(() => annuler.abort(), ATTENTE_MAX)
    const abandon = new Promise<never>((_, refuser) => {
      annuler.signal.addEventListener('abort', () => refuser(annuler.signal.reason), { once: true })
    })

    async function preparer() {
      const film = new Pellicule(await chargerImages(annuler.signal), GARDEES)
      // Les graisses de la bulle doivent être là avant de mesurer ses lignes.
      await Promise.allSettled([600, 800].map((g) => document.fonts.load(`${g} 18px 'Plus Jakarta Sans'`)))
      await film.preparer(imageEn(0))
      if (annuler.signal.aborted) film.fermer()
      else pellicule = film
    }

    async function lancer() {
      await Promise.race([preparer(), abandon])
      clearTimeout(limite)
      if (demontee) return
      let avant = performance.now()
      horloge = 0
      const tic = (maintenant: number) => {
        // Pas plus de 0,1 s à la fois : au retour d'une autre appli, la scène reprend où elle en était.
        horloge = (horloge ?? 0) + Math.min(0.1, (maintenant - avant) / 1000)
        avant = maintenant
        dessiner(horloge)
        if (!fixe) orchestre.avancer(horloge)
        // Animations réduites : une fois l'image dessinée, plus rien ne bouge.
        if (!fixe || dessinee < 0) trame = requestAnimationFrame(tic)
      }
      trame = requestAnimationFrame(tic)
      if (fixe) orchestre.avancer(deroule.face, true)
    }
    lancer().catch((err) => {
      if (demontee) return
      console.error('Bravo : images indisponibles', err)
      terminer()
    })

    return () => {
      demontee = true
      clearTimeout(limite)
      annuler.abort()
      cancelAnimationFrame(trame)
      orchestre.fermer()
      pellicule?.fermer()
    }
  })
</script>

<svelte:window onkeydown={touche} />

<!-- Toucher passe le vol. Le clavier passe par la fenêtre (Entrée ou Espace). -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="bravo" onclick={sauter} bind:clientWidth={largeur} bind:clientHeight={hauteur} out:fade|global={{ duration: fixe ? 0 : 200 }}>
  <div class="regle" bind:clientWidth={unite} aria-hidden="true"></div>
  <div class="scene" class:cachee={horloge === null}>
    <svg class="fx" viewBox="-0.5 -0.5 1 1" aria-hidden="true">{@html fixe ? etoiles(deroule, 0, true) : derriere(deroule, instant, demi, bas)}</svg>
    <canvas bind:this={toile} width={TAILLE_IMAGE} height={TAILLE_IMAGE} style:--cote={COTE} aria-hidden="true"
      style:transform="translate({place.x * unite}px, {place.y * unite}px) rotate({place.angle}deg)"></canvas>
    {#if !fixe}<svg class="fx" viewBox="-0.5 -0.5 1 1" aria-hidden="true">{@html devant(deroule, instant, demi, bas)}</svg>{/if}
    <div class="dit" style={styleBulle} aria-hidden="true"><Bulle titre={t('bravo.titre')} texte={t('bravo.texte')} pointe="calc(50% - var(--u) * .1)" /></div>
  </div>
  <!-- Toujours présent, rempli à l'ouverture de la bulle : le lecteur d'écran l'annonce à ce moment-là. -->
  <p class="lu" role="status">{#if horloge !== null && (fixe || instant >= deroule.bulle)}{t('bravo.titre')} {t('bravo.texte')}{/if}</p>
  <div class="fin" class:cachee={!boutonVisible} style:opacity={entreeBouton} style:transform="translateY({(1 - entreeBouton) * 18}px)">
    <button class="btn block" onclick={terminer}>{t('bravo.voir')}</button>
  </div>
</div>

<style>
  /* Fond blanc dans tous les thèmes (demande de Léo) : les couleurs de la scène sont fixes, comme celles de ses images. */
  .bravo {
    position: fixed; inset: 0; z-index: 60; overflow: hidden; container-type: size; background: #fff; color: #2a1d16;
    user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  }
  /* --u : une unité du modèle ; --y : hauteur du milieu de Barza à l'écran. */
  .bravo > * { --u: min(15.3cqw, 7.4cqh, 72px); --y: 56cqh; }
  .cachee { visibility: hidden; }
  .lu { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .regle { position: absolute; width: var(--u); height: 0; }
  .scene { position: absolute; left: 50%; top: var(--y); width: 0; height: 0; }
  canvas {
    position: absolute; width: calc(var(--u) * var(--cote)); height: calc(var(--u) * var(--cote)); max-width: none;
    left: calc(var(--u) * var(--cote) * -.5); top: calc(var(--u) * var(--cote) * -.5);
  }
  .fx { position: absolute; width: var(--u); height: var(--u); left: calc(var(--u) * -.5); top: calc(var(--u) * -.5); overflow: visible; pointer-events: none; }
  .dit {
    position: absolute; bottom: calc(var(--u) * 3.15); left: calc(max(-50cqw + 20px, -186px)); width: min(100cqw - 40px, 372px);
    display: flex; justify-content: center; transform-origin: 48% calc(100% + 14px);
  }
  .fin { position: absolute; left: 20px; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom)); max-width: 520px; margin: auto; }
  .fin .btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  @container (max-height: 700px) { .bravo > * { --u: min(15.3cqw, 7cqh); --y: 57cqh; } }
</style>
