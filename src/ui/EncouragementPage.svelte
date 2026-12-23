<script lang="ts">
  // Barza encourage en plein écran aux trois quarts d'une session (écran 13). Nouvelle scène du 2026-12-23 (demande de Léo),
  // au niveau de la scène d'intro : fond blanc, roulé-boulé, bulle dans la langue de l'interface, puis il repart en courant.
  // Le nombre de questions restantes, la jauge et le bouton sont là dès le début : on peut continuer sans attendre.
  // Jamais de gain, jamais de reproche. La page reste jusqu'à ce qu'on touche l'écran ou « On continue ! ».
  import { onMount } from 'svelte'
  import { t } from '../i18n'
  import { encouragementTag } from '../engine/encouragement'
  import Cigogne from './Cigogne.svelte'
  import { derouler, imageA, imageFixe, positionA } from './encourager/deroule'
  import { plume, poussiere } from './encourager/dessins'
  import { chargerImages, SEGMENTS } from './encourager/images'
  import Bulle from './film/Bulle.svelte'
  import { Pellicule } from './film/pellicule'
  import { borne, doux, FPS, pop } from './film/temps'
  import { reducedMotion } from './fx/confetti'
  import { feedback, motifCoupable } from './sfx'

  /** `reste` : questions restantes (étiquette) ; absent = « Presque au bout ». */
  let { reste, onclose }: { reste?: number; onclose: () => void } = $props()

  const TAILLE_IMAGE = 720
  /** Côté de l'image et distance entre son milieu et le sol, en unités du modèle (caméra de anim.py). */
  const COTE = 7
  const SOL = 2.517
  /** Images décodées d'avance, et gardées en mémoire (la plus longue boucle en compte 18). */
  const AVANCE = 8
  const GARDEES = 30
  /** Attente maximale des images : au-delà, l'ancienne cigogne tient la bulle. */
  const ATTENTE_MAX = 2500
  /** Temps que met la plume à se poser, après le départ de Barza. */
  const REPOS = 2.5

  const texte = t('encouragement.bulle')
  const deroule = derouler(SEGMENTS, texte)
  const fixe = reducedMotion()

  /** L'horloge de la scène, en secondes ; `null` tant que les images ne sont pas prêtes. */
  let horloge = $state<number | null>(null)
  /** Images illisibles : l'ancienne cigogne tient la bulle, immobile. */
  let secours = $state(false)
  let page = $state<HTMLDivElement>()
  let toile = $state<HTMLCanvasElement>()
  let largeur = $state(390)
  let unite = $state(60)
  let pellicule: Pellicule | undefined

  let immobile = $derived(fixe || secours)
  let instant = $derived(horloge ?? 0)
  let demi = $derived(largeur / 2 / Math.max(1, unite))
  let x = $derived(immobile ? 0 : positionA(deroule, instant, demi))
  /** Il s'étire quand il file. */
  let etire = $derived(immobile ? 0 : doux((instant - deroule.depart) / 0.2))
  let styleBulle = $derived.by(() => {
    if (immobile) return ''
    const ouverte = instant - deroule.bulle
    const presence = 1 - doux((instant - deroule.bond) / 0.12)
    const taille = (0.6 + 0.4 * pop(ouverte / 0.24)) * (0.9 + 0.1 * presence)
    return `opacity: ${borne(ouverte / 0.08) * presence}; transform: scale(${taille})`
  })

  const imageEn = (x: number) => (fixe ? imageFixe(SEGMENTS) : imageA(SEGMENTS, deroule, x))

  let dessinee = -1
  function dessiner(x: number) {
    if (!pellicule || !toile) return
    for (let k = 0; k <= AVANCE; k++) pellicule.prevoir(imageEn(x + k / FPS))
    const numero = imageEn(x)
    const image = pellicule.image(numero)
    if (!image || numero === dessinee) return
    const ctx = toile.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, TAILLE_IMAGE, TAILLE_IMAGE)
    ctx.drawImage(image, 0, 0, TAILLE_IMAGE, TAILLE_IMAGE)
    dessinee = numero
  }

  onMount(() => {
    page?.focus()
    let trame = 0
    let fermee = false
    let limite: ReturnType<typeof setTimeout> | undefined
    /** Fait taire les bruitages encore programmés quand on quitte la page. */
    const taire: (() => void)[] = []

    async function bruiter(son: 'culbute' | 'bulle' | 'bond' | 'detale') {
      const couper = await motifCoupable(son)
      if (fermee) couper()
      else taire.push(couper)
    }
    /** Les sons, chacun joué une fois quand l'horloge passe son instant. */
    const sons = fixe
      ? [{ a: 0, jouer: () => feedback('encouragement') }]
      : [
          { a: 0, jouer: () => bruiter('culbute') },
          { a: deroule.bulle - 0.08, jouer: () => bruiter('bulle') },
          { a: deroule.bulle - 0.05, jouer: () => feedback('encouragement') },
          { a: deroule.bond, jouer: () => bruiter('bond') },
          { a: deroule.course, jouer: () => bruiter('detale') },
        ]

    async function preparer() {
      const film = new Pellicule(await chargerImages(), GARDEES)
      await film.preparer(imageEn(0))
      // Trop tard : la page est fermée, ou l'ancienne cigogne a pris le relais.
      if (fermee || secours) film.fermer()
      else pellicule = film
    }

    async function lancer() {
      const abandon = new Promise<never>((_, refuser) => {
        limite = setTimeout(() => refuser(new Error('Images trop longues à venir')), ATTENTE_MAX)
      })
      await Promise.race([preparer(), abandon])
      clearTimeout(limite)
      if (fermee) return
      let avant = performance.now()
      horloge = 0
      const tic = (maintenant: number) => {
        // Pas plus de 0,1 s à la fois : au retour d'une autre appli, la scène reprend où elle en était.
        const x = (horloge ?? 0) + Math.min(0.1, (maintenant - avant) / 1000)
        avant = maintenant
        horloge = x
        while (sons.length && x >= sons[0].a) void sons.shift()!.jouer()
        dessiner(x)
        // Une fois la plume posée, plus rien ne bouge : on laisse le téléphone se reposer.
        const finie = fixe ? dessinee >= 0 : x > deroule.depart + REPOS
        if (!finie) trame = requestAnimationFrame(tic)
      }
      trame = requestAnimationFrame(tic)
    }
    lancer().catch((err) => {
      if (fermee) return
      console.error('Encouragement : images indisponibles', err)
      secours = true
      void feedback('encouragement')
    })

    return () => {
      fermee = true
      clearTimeout(limite)
      cancelAnimationFrame(trame)
      taire.forEach((couper) => couper())
      pellicule?.fermer()
    }
  })

  function onKey(e: KeyboardEvent) {
    // Touche restée enfoncée depuis la réponse : elle ne doit pas fermer la page à peine ouverte.
    if (e.repeat || (e.key !== 'Escape' && e.key !== 'Enter')) return
    e.preventDefault()
    onclose()
  }
</script>

<svelte:window onkeydown={onKey} />

<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="ov" class:immobile role="dialog" aria-modal="true" aria-labelledby="enc-reste" aria-describedby="enc-bulle" tabindex="-1" onclick={onclose} bind:this={page} bind:clientWidth={largeur}>
  <span class="tag" id="enc-reste">{encouragementTag(reste)}</span>

  <div class="regle" bind:clientWidth={unite} aria-hidden="true"></div>
  <div class="scene" class:cachee={horloge === null && !secours}>
    {#if !immobile}<svg class="fx" viewBox="-0.5 -0.5 1 1" aria-hidden="true">{@html poussiere(deroule, instant, demi) + plume(deroule, instant)}</svg>{/if}
    {#if secours}
      <div class="secours"><Cigogne humeur="hourra" taille={Math.min(230, unite * 4.4)} /></div>
    {:else}
      <canvas bind:this={toile} width={TAILLE_IMAGE} height={TAILLE_IMAGE} style:--cote={COTE} style:--sol={SOL}
        style:transform="translateX({x * unite}px) skewX({-7 * etire}deg) scaleX({1 + 0.1 * etire})"></canvas>
    {/if}
    <div class="dit" id="enc-bulle" style={styleBulle}><Bulle {texte} forte pointe="calc(50% - var(--u) * .3)" /></div>
  </div>

  <div class="jauge" aria-hidden="true"><i></i><b></b></div>
  <button class="btn go" onclick={(e) => { e.stopPropagation(); onclose() }}>{t('encouragement.continuer')}</button>
</div>

<style>
  /* Fond blanc dans tous les thèmes (demande de Léo) : les couleurs de la scène sont fixes, comme celles de ses images. */
  .ov {
    position: fixed; inset: 0; z-index: 45; overflow: hidden; container-type: size; background: #fff; color: #2a1d16; text-align: center; outline: none;
    cursor: pointer; animation: fade .25s ease-out both; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent;
    /* --u : une unité du modèle ; --y : hauteur du sol à l'écran. */
  }
  .ov > * { --u: min(15.3cqw, 7.1cqh, 72px); --y: 62cqh; }
  .cachee { visibility: hidden; }
  .regle { position: absolute; width: var(--u); height: 0; }

  .tag {
    position: absolute; top: calc(max(24px, 9cqh) + env(safe-area-inset-top)); left: 50%; translate: -50% 0; white-space: nowrap;
    font-size: 15px; font-weight: 700; background: #f3ecdf; border-radius: 99px; padding: 6px 14px; animation: up .3s .15s both;
  }

  .scene { position: absolute; left: 50%; top: var(--y); width: 0; height: 0; }
  canvas {
    position: absolute; width: calc(var(--u) * var(--cote)); height: calc(var(--u) * var(--cote)); max-width: none;
    left: calc(var(--u) * var(--cote) * -.5); top: calc(var(--u) * (var(--sol) * -1 - var(--cote) * .5)); transform-origin: 50% 86%;
  }
  .fx { position: absolute; width: var(--u); height: var(--u); left: calc(var(--u) * -.5); top: calc(var(--u) * -.5); overflow: visible; pointer-events: none; }
  .secours { position: absolute; bottom: 0; left: 0; translate: -50% 0; }

  .dit {
    position: absolute; bottom: calc(var(--u) * 4.75); left: calc(max(-50cqw + 20px, -186px)); width: min(100cqw - 40px, 372px);
    display: flex; justify-content: center; transform-origin: 50% calc(100% + 14px);
  }

  .jauge { position: absolute; left: 50%; top: calc(var(--y) + var(--u) * 1.3); width: 240px; height: 14px; margin-left: -120px; border-radius: 8px; background: #efe6d6; animation: up .3s .3s both; }
  /* Jauge brillante, comme sur la carte « Session du jour » (dégradé, lueur) et la jauge d'XP de l'accueil (filet clair, reflet qui passe). */
  .jauge i {
    position: absolute; left: 0; top: 0; bottom: 0; width: 75%; border-radius: 8px; overflow: hidden; background: linear-gradient(90deg, #ff8a3a, #ffc24d 60%, #ffe37a);
    box-shadow: 0 0 10px #ffcf5c, 0 0 18px rgb(255 155 61 / .6); animation: fill .9s .5s ease-out backwards, lueur 1.8s 1.4s ease-in-out infinite;
  }
  .jauge i::before { content: ''; position: absolute; left: 7px; right: 7px; top: 2.5px; height: 3px; border-radius: 3px; background: rgb(255 255 255 / .6); }
  .jauge i::after {
    content: ''; position: absolute; top: 0; bottom: 0; left: -50px; width: 40px; background: linear-gradient(100deg, transparent, rgb(255 255 255 / .75), transparent);
    animation: reflet 3.2s 1s ease-in-out infinite;
  }
  /* Le drapeau d'arrivée, en pastille au bout de la jauge. */
  .jauge b {
    position: absolute; right: -16px; top: -9px; width: 32px; height: 32px; border-radius: 50%; border: 3px solid #fff; box-shadow: 0 0 0 1.5px #2a1d16;
    background: conic-gradient(#fff 25%, #2a1d16 0 50%, #fff 0 75%, #2a1d16 0) 50% 50% / 10px 10px;
  }

  .go { position: absolute; left: 16px; right: 16px; bottom: calc(24px + env(safe-area-inset-bottom)); width: auto; max-width: 420px; margin: 0 auto; animation: up .3s .45s both; }

  .immobile, .immobile *, .immobile .jauge i::after { animation: none !important; }
  @container (max-height: 640px) { .ov > * { --u: min(15.3cqw, 6.6cqh); --y: 66cqh; } }
  @keyframes fade { from { opacity: 0; } }
  @keyframes up { from { opacity: 0; transform: translateY(14px); } }
  @keyframes fill { from { width: 0; } }
  @keyframes lueur { 50% { filter: brightness(1.12); } }
  @keyframes reflet { 0%, 40% { left: -50px; } 80%, 100% { left: 110%; } }
</style>
