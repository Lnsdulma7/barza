<script lang="ts">
  // « Bienvenue dans Plus » : l'œuf de papier violet se fend de lumière, explose, et Barza en jaillit, joyeux (maquette validée le 2026-12-25).
  // Animations réduites : seule la pose finale, sans mouvement ni son. Toucher l'écran passe directement à la fin.
  import { onMount } from 'svelte'
  import { t } from '../../i18n'
  import { go } from '../router.svelte'
  import { reducedMotion } from '../fx/confetti'
  import { haptic } from '../sfx'
  import { Pellicule } from '../film/pellicule'
  import { Orchestre } from '../intro/orchestre'
  import Plus from '../Plus.svelte'
  import { tSplit } from '../../i18n/helpers'
  import { doux, imageA, T } from './bienvenue/deroule'
  import { chargerImages, PIEDS, SEGMENTS } from './bienvenue/images'
  import { dessiner, type Images } from './bienvenue/scene'
  import { composer } from './bienvenue/sons'

  const fixe = reducedMotion()
  /** Après cet instant tout est posé ; seuls la danse de Barza, les confettis et la lumière continuent. */
  const CALME = T.bouton + 0.6
  const NETTETE_MAX = 2

  const orchestre = fixe ? undefined : new Orchestre(composer())
  let horloge = $state<number | null>(null)
  let toile = $state<HTMLCanvasElement>()
  let instant = $derived(horloge ?? 0)
  const [avant, apres] = tSplit('plus.bienvenue.titre', 'plus')
  /** Entrée d'un élément : il monte en apparaissant. */
  const entree = (debut: number) => {
    const k = doux((instant - debut) / 0.3)
    return `opacity: ${k}; transform: translateY(${(1 - k) * 14}px)`
  }
  let boutonVisible = $derived(instant > T.bouton)
  let bouton = $state<HTMLButtonElement>()
  $effect(() => { if (boutonVisible) bouton?.focus({ preventScroll: true }) })

  let vibre = false
  $effect(() => {
    if (vibre || horloge === null || fixe || horloge < T.boum) return
    vibre = true
    void haptic('tic')
  })

  function passer() {
    if (horloge === null || horloge >= CALME) return
    horloge = CALME
    orchestre?.avancer(CALME, true)
  }

  onMount(() => {
    const annuler = new AbortController()
    let trame = 0
    let pellicule: Pellicule | undefined
    let demontee = false
    let bancs: ImageBitmap[] = []

    async function lancer() {
      const blobs = await chargerImages(annuler.signal)
      const prets = await Promise.all(blobs.bancs.map((b) => createImageBitmap(b)))
      if (demontee) return prets.forEach((b) => b.close())
      bancs = prets
      const p = (pellicule = new Pellicule(blobs.barza, 70))
      let derniere: ImageBitmap | undefined
      const images: Images = { segments: SEGMENTS, pieds: PIEDS, bancs, barza: (i) => (derniere = p.image(i) ?? derniere) }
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
      horloge = debut
      if (fixe) return peindre(debut)
      let precedent = performance.now()
      const tic = (maintenant: number) => {
        // Pas plus de 0,1 s à la fois : au retour d'une autre appli, la scène reprend où elle en était.
        const x = (horloge ?? 0) + Math.min(0.1, (maintenant - precedent) / 1000)
        precedent = maintenant
        horloge = x
        for (let k = 0; k <= 8; k++) {
          const i = imageA(SEGMENTS, x + k / 24)
          if (!p.image(i)) p.prevoir(i)
        }
        void orchestre?.avancer(x, false)
        peindre(x)
        trame = requestAnimationFrame(tic)
      }
      trame = requestAnimationFrame(tic)
    }
    lancer().catch((err) => {
      if (demontee) return
      // Sans images, la page reste utile : titre, texte et bouton.
      console.error('Bienvenue dans Plus : images indisponibles', err)
      horloge = CALME
    })
    return () => {
      demontee = true
      annuler.abort()
      cancelAnimationFrame(trame)
      pellicule?.fermer()
      orchestre?.fermer()
      bancs.forEach((b) => b.close())
    }
  })
</script>

<!-- Toucher passe l'animation ; au clavier, le bouton suffit. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="bv" onclick={passer}>
  <canvas bind:this={toile} aria-hidden="true"></canvas>
  <div class="mots">
    <h1 style={entree(T.titre)}>{avant}<Plus taille="26px" />{apres}</h1>
    <p style={entree(T.texte)}>{t('plus.bienvenue.texte')}</p>
  </div>
  <div class="fin" style={entree(T.bouton)} class:cachee={!boutonVisible}>
    <button class="btn block" bind:this={bouton} onclick={(e) => { e.stopPropagation(); go('accueil') }}>{t('plus.bienvenue.parti')}</button>
  </div>
</div>

<style>
  .bv { position: fixed; inset: 0; z-index: 48; overflow: hidden; background: #2b1862; color: #fff; font-family: var(--font-title); user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .mots { position: absolute; left: 24px; right: 24px; top: 66%; text-align: center; color: #3a2470; }
  h1 { margin: 0; font-size: clamp(26px, 8cqw, 32px); font-weight: 800; line-height: 1.25; text-wrap: balance; }
  .mots p { margin: 8px 0 0; font-size: 17px; font-weight: 600; line-height: 1.45; color: #6a5a88; text-wrap: balance; }
  .fin { position: absolute; left: 20px; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom)); max-width: 520px; margin: auto; }
  .fin .btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  .cachee { visibility: hidden; }
</style>
