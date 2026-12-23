<script lang="ts">
  // Scène d'intro du premier lancement (demande de Léo, 2026-12-23), juste avant le choix de la langue : Barza tombe sur
  // les fesses, a mal, nous voit, puis se présente en quatre bulles. Toucher l'écran passe à la bulle suivante.
  // Animations réduites : Barza est déjà assis, seules les bulles se suivent. Images illisibles : on passe à la suite.
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'
  import { t } from '../../i18n'
  import { reducedMotion } from '../fx/confetti'
  import { pliFini } from '../splash/fin'
  import { borne, bulleOuverte, bulleSuivante, derouler, doux, FPS, hauteurA, imageA, imageFixe, pop, type Bulles } from './deroule'
  import { bribes, eclairs, effets, etoiles, PIQUANTS } from './dessins'
  import { chargerImages, Pellicule, SEGMENTS } from './images'
  import { marquerIntroVue } from './vue'

  let { onfin }: { onfin: () => void } = $props()

  /** Attente maximale des images après l'écran d'ouverture (réseau lent) : au-delà, on passe au choix de la langue. */
  const ATTENTE_MAX = 4000
  const TAILLE_IMAGE = 640
  /** Graisses des bulles 1 à 3, puis de la dernière. */
  const GRAISSES = [600, 800]

  const textes: Bulles = [t('intro.bulle1'), t('intro.bulle2'), t('intro.bulle3'), t('intro.bulle4')]
  /** Une phrase par ligne au moins : jamais « … la langue. Je » en fin de ligne. */
  const enLignes = (texte: string) => texte.replaceAll('. ', '.\n')
  const deroule = derouler(SEGMENTS, textes)
  const fixe = reducedMotion()

  /** L'horloge de la scène, en secondes ; `null` tant que les images ne sont pas prêtes. */
  let horloge = $state<number | null>(null)
  let ombre = $state('')
  let toile = $state<HTMLCanvasElement>()
  let pellicule: Pellicule | undefined
  let finie = false

  let instant = $derived(horloge ?? 0)
  let bulle = $derived(bulleOuverte(deroule, instant))
  let hauteur = $derived(fixe ? 0 : hauteurA(deroule, instant))
  let choc = $derived(instant - deroule.choc)

  let sol = $derived(borne(1 - hauteur * 0.9))
  let secousse = $derived(!fixe && choc > 0 && choc < 0.3 ? Math.sin(choc * 70) * 5 * (1 - choc / 0.3) : 0)
  let styleDouleur = $derived.by(() => {
    if (fixe || choc <= 0.03 || bulle > 0) return 'opacity: 0'
    const entree = pop((choc - 0.03) / 0.2)
    const reste = 1 - doux((instant - deroule.surprise - 0.02) / 0.12)
    const assis = doux((choc - 0.3) / 0.15) // la bulle redescend avec Barza, la pointe près du bec
    const angle = choc < 0.5 ? Math.sin(choc * 40) * 4 * (1 - choc / 0.5) : 0
    return `opacity: ${reste}; transform: translate(${assis * 3}%, ${15 * assis - hauteur * 45}%) scale(${entree * (0.7 + 0.3 * reste)}) rotate(${angle}deg)`
  })
  let styleBulle = $derived.by(() => {
    if (!bulle) return 'opacity: 0'
    const ouverte = instant - deroule.bulles[bulle - 1]
    const suivante = deroule.bulles[bulle]
    const reste = suivante === undefined ? 1 : 1 - doux((instant - suivante + 0.08) / 0.08)
    const taille = fixe ? 1 : (0.6 + 0.4 * pop(ouverte / 0.24)) * (0.94 + 0.06 * reste)
    return `opacity: ${borne(ouverte / 0.08) * reste}; transform: scale(${taille})`
  })
  let entreeBouton = $derived(doux((instant - deroule.bouton) / 0.3))
  let boutonVisible = $derived(entreeBouton > 0)

  const imageEn = (x: number) => (fixe ? imageFixe(SEGMENTS, bulleOuverte(deroule, x)) : imageA(SEGMENTS, deroule, x))

  let dessinee = -1
  function dessiner(x: number) {
    if (!pellicule || !toile) return
    // Les prochaines images, et le début de la bulle suivante (un toucher peut y sauter).
    for (let k = 0; k <= 8; k++) pellicule.prevoir(imageEn(x + k / FPS))
    const saut = bulleSuivante(deroule, x)
    if (saut !== undefined) for (let k = 0; k < 4; k++) pellicule.prevoir(imageEn(saut + k / FPS))
    const numero = imageEn(x)
    const image = pellicule.image(numero)
    if (!image || numero === dessinee) return
    const ctx = toile.getContext('2d')
    if (!ctx) return
    ctx.clearRect(0, 0, TAILLE_IMAGE, TAILLE_IMAGE)
    ctx.drawImage(image, 0, 0)
    dessinee = numero
  }

  function suite() {
    if (horloge === null || horloge < deroule.choc) return
    const debut = bulleSuivante(deroule, horloge)
    if (debut !== undefined) horloge = debut
  }
  function touche(e: KeyboardEvent) {
    if (e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return
    e.preventDefault()
    if (boutonVisible) terminer()
    else suite()
  }
  function terminer() {
    if (finie) return
    finie = true
    marquerIntroVue()
    onfin()
  }

  onMount(() => {
    const annuler = new AbortController()
    let trame = 0
    let limite: ReturnType<typeof setTimeout> | undefined
    let demontee = false
    const debut = fixe ? deroule.bulles[0] : 0

    async function preparer() {
      const images = await chargerImages(annuler.signal)
      annuler.signal.throwIfAborted()
      pellicule = new Pellicule(images.barza)
      ombre = URL.createObjectURL(images.ombre)
      // La graisse des bulles doit être là avant de mesurer leurs lignes.
      await Promise.allSettled(GRAISSES.map((g) => document.fonts.load(`${g} 18px 'Plus Jakarta Sans'`)))
      await pellicule.preparer(imageEn(debut))
    }
    /** Échoue quand l'attente maximale est dépassée, même si un décodage ne finit jamais. */
    const abandon = new Promise<never>((_, refuser) => {
      annuler.signal.addEventListener('abort', () => refuser(annuler.signal.reason), { once: true })
    })

    async function lancer() {
      const attente = pliFini.then(() => { limite = setTimeout(() => annuler.abort(), ATTENTE_MAX) })
      await Promise.race([Promise.all([preparer(), attente]), abandon])
      clearTimeout(limite)
      if (demontee) return

      let avant = performance.now()
      horloge = debut
      const tic = (maintenant: number) => {
        // Pas plus de 0,1 s à la fois : au retour d'une autre appli, la scène reprend où elle en était.
        horloge = (horloge ?? debut) + Math.min(0.1, (maintenant - avant) / 1000)
        avant = maintenant
        dessiner(horloge)
        trame = requestAnimationFrame(tic)
      }
      trame = requestAnimationFrame(tic)
    }
    lancer().catch((err) => {
      if (demontee) return
      console.error('Scène d’intro : images indisponibles', err)
      onfin()
    })

    return () => {
      demontee = true
      clearTimeout(limite)
      annuler.abort()
      cancelAnimationFrame(trame)
      pellicule?.fermer()
      if (ombre) URL.revokeObjectURL(ombre)
    }
  })

  /** La bulle épouse ses lignes : sans cela, un texte sur deux lignes laisse du vide sur les côtés. */
  function ajuster(p: HTMLElement) {
    const portee = document.createRange()
    portee.selectNodeContents(p.firstElementChild!)
    const lignes = [...portee.getClientRects()]
    if (!lignes.length) return
    const echelle = p.getBoundingClientRect().width / p.offsetWidth || 1
    const largeur = (Math.max(...lignes.map((l) => l.right)) - Math.min(...lignes.map((l) => l.left))) / echelle
    const { paddingLeft, paddingRight } = getComputedStyle(p)
    p.style.width = `${Math.ceil(largeur + parseFloat(paddingLeft) + parseFloat(paddingRight)) + 4}px`
  }
</script>

<svelte:window onkeydown={touche} />

<!-- Le clavier passe par la fenêtre (Entrée ou Espace) : la scène entière est la zone à toucher. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="intro" onclick={suite} out:fade|global={{ duration: fixe ? 0 : 250 }}>
  <div class="monde" class:cachee={horloge === null || (!fixe && instant < deroule.chute)} style:transform="translateY({secousse}px)">
    <div class="barza">
      {#if ombre}<img class="ombre" src={ombre} alt="" style:opacity={sol ** 1.6} style:transform="scale({0.6 + 0.4 * sol})" />{/if}
      <svg class="fx" viewBox="0 0 100 100" aria-hidden="true">{#if !fixe}{@html bribes(deroule, instant)}{/if}</svg>
      <canvas bind:this={toile} width={TAILLE_IMAGE} height={TAILLE_IMAGE} style:transform="translateY({-hauteur * 100}%)"></canvas>
      <svg class="fx" viewBox="0 0 100 100" aria-hidden="true">
        {#if !fixe}{@html effets(deroule, instant)}{:else if bulle === 4}{@html etoiles(1, true)}{/if}
      </svg>
      <div class="douleur" style={styleDouleur} aria-hidden="true">
        <svg viewBox="0 0 104 98">
          <path d={PIQUANTS} fill="#fffdf8" stroke="#e0d5c0" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke" />
          {#if choc > 0 && !bulle}{@html eclairs(deroule, instant)}{/if}
        </svg>
      </div>
    </div>
    <div class="dit" style={styleBulle} aria-live="polite">
      {#key bulle}
        {#if bulle}
          <p class:finale={bulle === 4} {@attach ajuster}>
            <span>{enLignes(textes[bulle - 1])}</span>
            <svg viewBox="0 0 26 14" aria-hidden="true">
              <path d="M2 0L13 12L24 0" fill="#fffdf8" stroke="#e0d5c0" stroke-width="1.5" stroke-linejoin="round" />
              <path d="M1 -1H25V.6H1z" fill="#fffdf8" />
            </svg>
          </p>
        {/if}
      {/key}
    </div>
  </div>
  <div class="fin" class:cachee={!boutonVisible} style:opacity={entreeBouton} style:transform="translateY({fixe ? 0 : (1 - entreeBouton) * 18}px)">
    <button class="btn block" onclick={terminer}>{t('intro.commencer')}</button>
  </div>
</div>

<style>
  /* Fond blanc dans tous les thèmes (demande de Léo) : les couleurs de la scène sont fixes, comme celles de ses images. */
  .intro {
    position: fixed; inset: 0; z-index: 900; background: #fff; color: #2a1d16; overflow: hidden; container-type: size;
    cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  }
  .cachee { visibility: hidden; }
  /* --s : taille de Barza ; --y : hauteur de son milieu à l'écran. */
  .monde { position: absolute; inset: 0; --s: min(84cqw, 47cqh, 380px); --y: 53cqh; }
  .barza { position: absolute; left: 50%; top: var(--y); width: var(--s); height: var(--s); margin: calc(var(--s) * -.46) 0 0 calc(var(--s) * -.5); }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .ombre { position: absolute; inset: -25%; width: 150%; height: 150%; max-width: none; transform-origin: 48% 71%; }
  .fx { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }

  .douleur { position: absolute; left: 57%; top: -16%; width: 41%; transform-origin: 14% 100%; }
  .douleur svg { display: block; width: 100%; overflow: visible; }

  .dit {
    position: absolute; left: 0; right: 0; bottom: calc(100cqh - var(--y) + var(--s) * .455); margin: auto;
    width: min(100cqw - 40px, 372px); display: flex; justify-content: center; transform-origin: 43% calc(100% + 14px);
  }
  .dit p {
    position: relative; margin: 0; max-width: 100%; padding: 14px 18px; background: #fffdf8; border: 1.5px solid #e0d5c0; border-radius: 18px;
    font-size: 18px; font-weight: 600; line-height: 1.4; text-align: center; text-wrap: balance; white-space: pre-line;
  }
  .dit p.finale { font-size: 21px; font-weight: 800; line-height: 1.25; }
  .dit svg { position: absolute; left: calc(50% - var(--s) * .065); top: calc(100% - 1.5px); width: 26px; height: 14px; margin-left: -13px; overflow: visible; }

  .fin { position: absolute; left: 20px; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom)); max-width: 520px; margin: auto; }
  .fin .btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; }

  @container (max-height: 700px) {
    .monde { --s: min(84cqw, 43cqh); --y: 62cqh; }
    .dit p { font-size: 16px; padding: 11px 16px; }
    .dit p.finale { font-size: 18px; }
  }
</style>
