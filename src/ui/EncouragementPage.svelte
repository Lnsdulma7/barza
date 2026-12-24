<script lang="ts">
  // Barza encourage en plein écran aux trois quarts d'une session (écran 13). Trois scènes sur fond blanc (demande de Léo, 2026-12-24),
  // tirées dans un ordre aléatoire qui tourne en boucle : la roulade, le saut à l'élastique, le drapeau d'arrivée (ui/encourager/).
  // Le nombre de questions restantes, la jauge et le bouton sont là dès le début : on peut continuer sans attendre.
  // Jamais de gain, jamais de reproche. La page reste jusqu'à ce qu'on touche l'écran ou « On continue ! ».
  import { onMount } from 'svelte'
  import { t } from '../i18n'
  import { encouragementTag, type SceneEncouragement } from '../engine/encouragement'
  import Cigogne from './Cigogne.svelte'
  import { drapeauScene } from './encourager/drapeau'
  import { elastiqueScene } from './encourager/elastique'
  import { roulade } from './encourager/roulade'
  import type { Calque, Scene } from './encourager/scene'
  import { sceneSuivante } from './encourager/tirage'
  import Bulle from './film/Bulle.svelte'
  import { Pellicule } from './film/pellicule'
  import { borne, doux, FPS, pop } from './film/temps'
  import { reducedMotion } from './fx/confetti'
  import { feedback, motifCoupable } from './sfx'

  /** `reste` : questions restantes (étiquette) ; absent = « Presque au bout ». `scene` : imposée (essais), sinon la suivante de la boucle. */
  let { reste, scene: imposee, onclose }: { reste?: number; scene?: SceneEncouragement; onclose: () => void } = $props()

  const SCENES: Record<SceneEncouragement, () => Scene> = {
    roulade: () => roulade(t('encouragement.bulle')),
    elastique: () => elastiqueScene(t('encouragement.bulleElastique')),
    drapeau: () => drapeauScene(t('encouragement.bulleDrapeau')),
  }
  // La scène est tirée une fois, à l'ouverture.
  // svelte-ignore state_referenced_locally
  const scene = SCENES[imposee ?? sceneSuivante()]()
  const { bulle, calques } = scene

  /** Images décodées d'avance. */
  const AVANCE = 8
  /** Attente maximale des images : au-delà, l'ancienne cigogne tient la bulle. */
  const ATTENTE_MAX = 2500
  const fixe = reducedMotion()

  /** L'horloge de la scène, en secondes ; `null` tant que les images ne sont pas prêtes. */
  let horloge = $state<number | null>(null)
  /** Images illisibles : l'ancienne cigogne tient la bulle, immobile. */
  let secours = $state(false)
  let page = $state<HTMLDivElement>()
  let toiles = $state<HTMLCanvasElement[]>([])
  let largeur = $state(390)
  let unite = $state(60)
  let pellicule: Pellicule | undefined

  let immobile = $derived(fixe || secours)
  let instant = $derived(fixe ? scene.fixe : (horloge ?? 0))
  let demi = $derived(largeur / 2 / Math.max(1, unite))
  let bulleDessous = $derived(bulle.dessous && !secours)
  let styleBulle = $derived.by(() => {
    if (immobile) return ''
    const ouverte = instant - bulle.ouvre
    const presence = bulle.ferme === undefined ? 1 : 1 - doux((instant - bulle.ferme) / 0.12)
    const taille = (0.6 + 0.4 * pop(ouverte / 0.24)) * (0.9 + 0.1 * presence)
    return `opacity: ${borne(ouverte / 0.08) * presence}; transform: scale(${taille})`
  })
  function styleCalque(c: Calque): string {
    const { x, y = 0, angle = 0, penche = 0, etire = 1 } = c.pose(instant, demi)
    return `transform: translate(${x * unite}px, ${y * unite}px) rotate(${angle}deg) skewX(${penche}deg) scaleX(${etire})`
  }

  /** Dernière image dessinée sur chaque toile. */
  const dessinees = calques.map(() => -1)
  function dessiner(x: number) {
    if (!pellicule) return
    for (const [i, calque] of calques.entries()) {
      for (let k = 0; k <= (fixe ? 0 : AVANCE); k++) pellicule.prevoir(calque.image(x + k / FPS))
      const numero = calque.image(x)
      const image = pellicule.image(numero)
      const ctx = toiles[i]?.getContext('2d')
      if (!image || !ctx || numero === dessinees[i]) continue
      ctx.clearRect(0, 0, calque.pixels, calque.pixels)
      ctx.drawImage(image, 0, 0, calque.pixels, calque.pixels)
      dessinees[i] = numero
    }
  }

  onMount(() => {
    page?.focus()
    let trame = 0
    let fermee = false
    let limite: ReturnType<typeof setTimeout> | undefined
    /** Fait taire les bruitages encore programmés quand on quitte la page. */
    const taire: (() => void)[] = []

    async function jouer({ motif }: Scene['sons'][number]) {
      // Le cri de Barza vibre aussi : il passe par le retour habituel.
      if (motif === 'encouragement') return feedback(motif)
      const couper = await motifCoupable(motif)
      if (fermee) couper()
      else taire.push(couper)
    }
    /** Les sons, chacun joué une fois quand l'horloge passe son instant. */
    const sons: Scene['sons'][number][] = fixe ? [{ a: 0, motif: 'encouragement' }] : [...scene.sons]

    async function preparer() {
      const film = new Pellicule(await scene.charger(), scene.gardees)
      try {
        await Promise.all(calques.map((c) => film.preparer(c.image(fixe ? scene.fixe : 0))))
      } catch (err) {
        film.fermer()
        throw err
      }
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
        while (sons.length && x >= sons[0].a) void jouer(sons.shift()!)
        dessiner(fixe ? scene.fixe : x)
        // Une fois la scène finie, plus rien ne bouge : on laisse le téléphone se reposer.
        const finie = fixe ? dessinees.every((numero) => numero >= 0) : x > scene.repos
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
  <span class="tag" class:nette={bulle.dessous} id="enc-reste">{encouragementTag(reste)}</span>

  <div class="regle" bind:clientWidth={unite} aria-hidden="true"></div>
  <div class="scene" class:cachee={horloge === null && !secours}>
    {#if secours}
      <div class="secours"><Cigogne humeur="hourra" taille={Math.min(230, unite * 4.4)} /></div>
    {:else}
      <svg class="fx" viewBox="-0.5 -0.5 1 1" aria-hidden="true">{@html scene.dessous(instant, demi)}</svg>
      {#each calques as calque, i (i)}
        <canvas bind:this={toiles[i]} width={calque.pixels} height={calque.pixels} style:--cote={calque.cote} style:--mx={calque.milieu[0]} style:--my={calque.milieu[1]}
          style:transform-origin={calque.pivot} style={styleCalque(calque)}></canvas>
      {/each}
      {#if scene.dessus}<svg class="fx" viewBox="-0.5 -0.5 1 1" aria-hidden="true">{@html scene.dessus(instant, demi)}</svg>{/if}
    {/if}
    <div class="dit" class:dessous={bulleDessous} id="enc-bulle" style:--by={secours ? -4.75 : bulle.y} style={styleBulle}>
      <Bulle texte={bulle.texte} forte versHaut={bulleDessous} pointe="max(30px, calc(50% + var(--u) * {secours ? -0.3 : bulle.pointe}))" />
    </div>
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

  /* Devant la scène : l'élastique passe derrière. */
  .tag {
    position: absolute; z-index: 1; top: calc(max(24px, 9cqh) + env(safe-area-inset-top)); left: 50%; translate: -50% 0; white-space: nowrap;
    font-size: 15px; font-weight: 700; background: #f3ecdf; border-radius: 99px; padding: 6px 14px; animation: up .3s .15s both;
  }

  /* Barza passe derrière dès l'ouverture : on ne le voit pas à travers. */
  .nette { animation: none; }

  .scene { position: absolute; left: 50%; top: var(--y); width: 0; height: 0; }
  canvas {
    position: absolute; width: calc(var(--u) * var(--cote)); height: calc(var(--u) * var(--cote)); max-width: none;
    left: calc(var(--u) * (var(--mx) - var(--cote) * .5)); top: calc(var(--u) * (var(--my) - var(--cote) * .5));
  }
  .fx { position: absolute; width: var(--u); height: var(--u); left: calc(var(--u) * -.5); top: calc(var(--u) * -.5); overflow: visible; pointer-events: none; }
  .secours { position: absolute; bottom: 0; left: 0; translate: -50% 0; }

  .dit {
    position: absolute; bottom: calc(var(--u) * var(--by) * -1); left: calc(max(-50cqw + 20px, -186px)); width: min(100cqw - 40px, 372px);
    display: flex; justify-content: center; transform-origin: 50% calc(100% + 14px);
  }
  .dit.dessous { bottom: auto; top: calc(var(--u) * var(--by)); transform-origin: 50% -14px; }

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
