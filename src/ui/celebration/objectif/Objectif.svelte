<script lang="ts">
  // « Objectif du jour atteint » (demande de Léo, 2026-12-23) : sur fond blanc, Barza fonce vers le ciel dans le vent et les flammes,
  // attrape une étoile, puis annonce « Objectif atteint ! » dans sa lumière. En dessous : l'XP du jour, l'objectif, la série.
  // Toucher l'écran va droit à la pose finale. Animations réduites : la pose finale, sans mouvement.
  import { onMount } from 'svelte'
  import { t } from '../../../i18n'
  import { reducedMotion } from '../../fx/confetti'
  import { feedback, haptic } from '../../sfx'
  import { Pellicule } from '../../film/pellicule'
  import Leu from '../../lei/Leu.svelte'
  import { borne, doux, FPS, freine, imageA, pop, T } from './deroule'
  import { chargerImages, ETOILE, SEGMENTS } from './images'
  import { bulleA, dessiner, MILIEU, type Images } from './scene'

  let { avant, xp, objectif, serie, lei, onclose, pilote }: {
    /** XP du jour avant la séance, puis maintenant. */
    avant: number
    xp: number
    objectif: number
    /** La série du jour est validée. */
    serie: boolean
    lei: number
    onclose: () => void
    /** Reçoit la commande de l'horloge (aperçus et captures). */
    pilote?: (aller: (t: number) => Promise<void>) => void
  } = $props()

  const fixe = reducedMotion()
  /** Netteté du canvas : au-delà, l'œil ne voit plus la différence et le téléphone chauffe. */
  const NETTETE_MAX = 2
  /** Fin des confettis et des gerbes : la pose tient, seule la lumière bouge encore. */
  const CALME = T.bulle + 6

  let horloge = $state<number | null>(null)
  let toile = $state<HTMLCanvasElement>()
  let instant = $derived(horloge ?? 0)
  let bulle = $derived(bulleA(instant))
  let compte = $derived(Math.round(avant + (xp - avant) * freine((instant - T.compteur) / (T.compteurFin - T.compteur))))
  let rebond = $derived(1 + 0.16 * Math.sin(Math.PI * borne((instant - T.compteurFin + 0.05) / 0.28)))
  /** Entrée d'un élément du bas : il monte en apparaissant. */
  const entree = (debut: number) => {
    const k = doux((instant - debut) / 0.28)
    return `opacity: ${k}; transform: translateY(${(1 - k) * 16}px)`
  }
  let boutonVisible = $derived(instant > T.bouton)
  let bouton = $state<HTMLButtonElement>()
  // Au clavier, le focus arrive sur « Continuer » dès qu'il apparaît.
  $effect(() => { if (boutonVisible) bouton?.focus({ preventScroll: true }) })

  // « Étoile ! » démarre au décollage : l'envol monte pendant 1,4 s et l'étoile est brandie sur la gerbe de clochettes (T.eclat).
  // Animations réduites : la pose est déjà là, on joue seulement le court « Plein ! ».
  let annonce = false
  $effect(() => {
    if (annonce || horloge === null || (!fixe && horloge < T.depart)) return
    annonce = true
    void feedback(fixe ? 'plein' : 'etoile')
    if (fixe) void haptic('tic')
  })
  // La vibration tombe avec l'étoile brandie.
  let vibre = false
  $effect(() => {
    if (vibre || horloge === null || horloge < T.eclat) return
    vibre = true
    void haptic('tic')
  })

  function passer() {
    if (horloge !== null && horloge > T.depart && horloge < T.bulle) horloge = T.bulle
  }

  onMount(() => {
    const annuler = new AbortController()
    let trame = 0
    let pellicule: Pellicule | undefined
    let demontee = false
    let nuages: ImageBitmap[] = []

    async function lancer() {
      const blobs = await chargerImages(annuler.signal)
      nuages = await Promise.all(blobs.nuages.map((b) => createImageBitmap(b)))
      await document.fonts.load("800 26px 'Plus Jakarta Sans'").catch(() => undefined)
      if (demontee) return
      const p = (pellicule = new Pellicule(blobs.barza))
      let derniere: ImageBitmap | undefined
      const images: Images = { segments: SEGMENTS, etoile: ETOILE, nuages, barza: (i) => (derniere = p.image(i) ?? derniere) }

      const peindre = (x: number) => {
        if (!toile) return
        const n = Math.min(devicePixelRatio || 1, NETTETE_MAX)
        const [l, h] = [toile.clientWidth, toile.clientHeight]
        if (toile.width !== Math.round(l * n) || toile.height !== Math.round(h * n)) {
          toile.width = Math.round(l * n)
          toile.height = Math.round(h * n)
        }
        const ctx = toile.getContext('2d')
        if (!ctx) return
        ctx.setTransform(n, 0, 0, n, 0, 0)
        ctx.clearRect(0, 0, l, h)
        dessiner(ctx, l, h, x, images)
      }
      const debut = fixe ? CALME : 0
      await p.preparer(imageA(SEGMENTS, debut))
      if (demontee) return
      if (pilote) {
        horloge = debut
        pilote(async (x) => { await p.preparer(imageA(SEGMENTS, x)); horloge = x; peindre(x) })
        return
      }
      let precedent = performance.now()
      let derniereTrame = 0
      horloge = debut
      const tic = (maintenant: number) => {
        // Pas plus de 0,1 s à la fois : au retour d'une autre appli, la scène reprend où elle en était.
        horloge = (horloge ?? 0) + Math.min(0.1, (maintenant - precedent) / 1000)
        precedent = maintenant
        for (let k = 0; k <= 8; k++) {
          const i = imageA(SEGMENTS, horloge + k / FPS)
          if (!p.image(i)) p.prevoir(i)
        }
        // Une fois la pose tenue, seule la lumière respire : 30 images par seconde suffisent.
        if (horloge < CALME || maintenant - derniereTrame >= 33) {
          peindre(horloge)
          derniereTrame = maintenant
        }
        trame = requestAnimationFrame(tic)
      }
      if (fixe) peindre(debut)
      else trame = requestAnimationFrame(tic)
    }
    lancer().catch((err) => {
      if (demontee) return
      // Sans images, la page reste utile : bulle, XP et bouton.
      console.error('Objectif atteint : images indisponibles', err)
      horloge = CALME
    })
    return () => {
      demontee = true
      annuler.abort()
      cancelAnimationFrame(trame)
      pellicule?.fermer()
      nuages.forEach((n) => n.close())
    }
  })
</script>

<!-- Toucher passe l'animation ; au clavier, le bouton « Continuer » suffit. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="obj" onclick={passer} style:--milieu="{MILIEU * 100}cqh">
  <canvas bind:this={toile} aria-hidden="true"></canvas>
  <div class="dit" style:opacity={bulle.opacite} style:transform="scale({bulle.taille}) rotate({bulle.angle}deg)">
    <h1>
      {t('objectif.bulle')}
      <svg viewBox="0 0 30 17" aria-hidden="true">
        <path d="M2 0L13 15L28 0" fill="#fffdf8" stroke="#e0d5c0" stroke-width="1.5" stroke-linejoin="round" />
        <path d="M1 -1.5H29V.7H1z" fill="#fffdf8" />
      </svg>
    </h1>
  </div>
  <div class="bilan">
    <div class="xp" style:opacity={doux((instant - T.compteur + 0.1) / 0.2)} style:transform="scale({(0.7 + 0.3 * pop((instant - T.compteur + 0.1) / 0.3)) * rebond})">
      <span class="sr">{xp} {t('objectif.xp')}</span><span aria-hidden="true">{compte} <small>{t('objectif.xp')}</small></span>
    </div>
    <p style={entree(T.objectif)}>{t('objectif.jour', { n: objectif })}{#if serie}{' '}<span class="serie">· {t('objectif.serie')}</span>{/if}</p>
    <p class="gain" style={entree(T.gain)}><Leu size={22} /> {t('objectif.gain', { n: lei })}</p>
  </div>
  <div class="fin" style={entree(T.bouton)} class:cachee={!boutonVisible}>
    <button class="btn block" bind:this={bouton} onclick={(e) => { e.stopPropagation(); onclose() }}>{t('objectif.continuer')}</button>
  </div>
</div>

<style>
  /* Fond blanc dans tous les thèmes (demande de Léo) : les couleurs de la scène sont fixes, comme celles de ses images. */
  .obj {
    position: fixed; inset: 0; z-index: 48; background: #fff; color: #2a1d16; overflow: hidden; container-type: size;
    user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
    font-family: var(--font-title);
  }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  /* --u : unité du dessin, la même que unite() dans scene.ts. */
  .dit, .bilan { --u: min(16cqw, 7.25cqh, 78px); }
  .dit {
    position: absolute; left: 12px; right: 12px; bottom: calc(100cqh - var(--milieu) + var(--u) * 3.02 + 12px); display: flex; justify-content: center;
    transform-origin: calc(50% - var(--u) * .5) calc(100% + 14px);
  }
  h1 {
    position: relative; margin: 0; padding: 12px 22px 13px; background: #fffdf8; border: 1.5px solid #e0d5c0; border-radius: 20px;
    font-size: clamp(22px, 7cqw, 30px); font-weight: 800; line-height: 1.2; letter-spacing: -.01em; text-align: center; text-wrap: balance;
  }
  h1 svg { position: absolute; left: calc(50% - var(--u) * .5); top: calc(100% - 1.5px); width: 30px; height: 17px; margin-left: -15px; overflow: visible; }

  .bilan { position: absolute; left: 16px; right: 16px; top: calc(var(--milieu) + var(--u) * 2.55); display: flex; flex-direction: column; align-items: center; text-align: center; }
  .xp { font-size: clamp(52px, 8.8cqh, 76px); font-weight: 800; line-height: 1; letter-spacing: -.03em; font-variant-numeric: tabular-nums; color: #b84508; }
  .xp small { font-size: .36em; letter-spacing: 0; margin-left: -.12em; color: #6a5444; }
  .bilan p { margin: 8px 0 0; font-size: 17px; font-weight: 600; line-height: 1.4; color: #6a5444; }
  .serie { white-space: nowrap; }
  .bilan .gain { display: inline-flex; align-items: center; gap: 4px; margin-top: 10px; font-size: 18px; font-weight: 800; color: #8a5410; }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }

  .fin { position: absolute; left: 20px; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom)); max-width: 520px; margin: auto; }
  .fin .btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  .cachee { visibility: hidden; }

  @container (max-height: 700px) {
    .bilan p { font-size: 15px; margin-top: 4px; }
    .bilan .gain { font-size: 16px; margin-top: 4px; }
    .fin .btn { min-height: 54px; }
  }
</style>
