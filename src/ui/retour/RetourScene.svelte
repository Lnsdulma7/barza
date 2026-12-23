<script lang="ts">
  // « Le retour » après une absence (demande de Léo, 2026-12-23) : sur fond blanc, Barza est assis de dos, il nous entend,
  // se retourne ravi (« Content de te revoir ! »), propose de reprendre en douceur, puis montre les mots et le bouton.
  // Toucher l'écran passe à la suite ; la musique (faireMusique) suit la même horloge. Animations réduites : Barza est déjà face à nous, seules les bulles se suivent.
  import { onMount } from 'svelte'
  import { reducedMotion } from '../fx/confetti'
  import { borne, doux, FPS, pop } from '../intro/deroule'
  import { Pellicule } from '../intro/images'
  import { bulleRetour, demiTour, depliage, deroulerRetour, etapeSuivante, hauteurRetour, imageFixeRetour, imageRetour, placement, type DerouleRetour } from './deroule'
  import { effetsRetour } from './dessins'
  import { chargerImagesRetour, SEGMENTS_RETOUR } from './images'

  export interface MotRetour { texte: string; traduction?: string }

  let { bulles, mots, langue, bouton, plusTard, titleId, onaction, onlater, onpret, onpanne, faireMusique }: {
    bulles: readonly [string, string]; mots: MotRetour[]; langue: string; bouton: string; plusTard: string; titleId: string
    onaction: () => void; onlater: () => void
    /** Les images sont prêtes, la scène démarre. */
    onpret: () => void
    /** Images illisibles ou trop lentes à venir. */
    onpanne: () => void
    /** Musique calée sur le déroulé : appelée une fois, à l'ouverture de la scène. */
    faireMusique?: (d: DerouleRetour) => { avance: (t: number) => void; saute: (t: number) => void } | undefined
  } = $props()

  const ATTENTE_MAX = 4000
  const TAILLE_IMAGE = 640
  /** Part du cadre de l'image occupée par Barza en hauteur, et marge vide au-dessus de sa huppe. */
  const HAUT_BARZA = 0.83
  const MARGE_HUPPE = 0.045
  const POINTE = 14
  /** Place gardée en haut : les points de position des pages d'arrivée. */
  const RESERVE_HAUT = 36

  // La page ne change pas de textes ni de mots pendant qu'elle joue.
  // svelte-ignore state_referenced_locally
  const deroule = deroulerRetour(SEGMENTS_RETOUR, bulles, mots.length)
  // svelte-ignore state_referenced_locally
  const enTraduction = mots.some((m) => m.traduction)
  const fixe = reducedMotion()
  // svelte-ignore state_referenced_locally
  const musique = faireMusique?.(deroule)

  let horloge = $state<number | null>(null)
  let ombres = $state<[string, string]>()
  let toile = $state<HTMLCanvasElement>()
  let pellicule: Pellicule | undefined
  let largeur = $state(0)
  let hauteurPage = $state(0)
  let hauteurBulle = $state(0)
  let hauteurBas = $state(0)

  let instant = $derived(horloge ?? 0)
  let bulle = $derived(bulleRetour(deroule, instant))
  let hauteur = $derived(fixe ? 0 : hauteurRetour(deroule, instant))
  let sol = $derived(borne(1 - hauteur * 2.2))
  let face = $derived(fixe ? 1 : demiTour(deroule, instant))
  let place = $derived(fixe ? Number(instant >= deroule.liste) : placement(deroule, instant))

  // Barza en grand au milieu, puis réduit au-dessus de la liste : sa taille s'adapte à la place qui reste.
  let grand = $derived(Math.min(largeur * 0.84, hauteurPage * 0.47, 380))
  let cadreGrand = $derived({ taille: grand, haut: hauteurPage * 0.53 - grand * 0.46 })
  let cadrePetit = $derived.by(() => {
    const libre = hauteurPage - hauteurBas - RESERVE_HAUT
    const marge = Math.max(14, libre * 0.05)
    const taille = Math.max(96, Math.min(grand, (libre - 2 * marge - hauteurBulle - POINTE) / HAUT_BARZA))
    const reste = Math.max(0, libre - hauteurBulle - POINTE - taille * HAUT_BARZA)
    return { taille, haut: RESERVE_HAUT + reste * 0.72 + hauteurBulle + POINTE - taille * MARGE_HUPPE }
  })
  let taille = $derived(cadreGrand.taille + (cadrePetit.taille - cadreGrand.taille) * place)
  let haut = $derived(cadreGrand.haut + (cadrePetit.haut - cadreGrand.haut) * place)
  let zoom = $derived(grand ? taille / grand : 1)

  let styleBulle = $derived.by(() => {
    if (!bulle) return 'opacity: 0'
    const ouverte = instant - deroule.bulles[bulle - 1]
    const suivante = deroule.bulles[bulle]
    const reste = suivante === undefined ? 1 : 1 - doux((instant - suivante + 0.08) / 0.08)
    const echelle = fixe ? 1 : (0.6 + 0.4 * pop(ouverte / 0.24)) * (0.94 + 0.06 * reste)
    return `opacity: ${borne(ouverte / 0.08) * reste}; transform: scale(${echelle})`
  })
  let entreeBouton = $derived(doux((instant - deroule.bouton) / 0.3))
  let boutonVisible = $derived(entreeBouton > 0)

  /** Une étiquette se déplie depuis son bord haut, comme une bande de papier. */
  function styleMot(i: number): string {
    const k = depliage(deroule, instant, i)
    if (k <= 0) return 'visibility: hidden'
    if (fixe || k >= 1) return ''
    return `opacity: ${borne(k * 5)}; transform: perspective(420px) rotateX(${-92 * (1 - pop(k))}deg); filter: brightness(${1 - 0.1 * (1 - doux(k * 1.3))})`
  }

  const imageEn = (x: number) => (fixe ? imageFixeRetour(SEGMENTS_RETOUR, deroule, x) : imageRetour(SEGMENTS_RETOUR, deroule, x))

  let dessinee = -1
  function dessiner(x: number) {
    if (!pellicule || !toile) return
    for (let k = 0; k <= 8; k++) pellicule.prevoir(imageEn(x + k / FPS))
    const saut = etapeSuivante(deroule, x)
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
    if (horloge === null) return
    const debut = etapeSuivante(deroule, horloge)
    if (debut === undefined) return
    horloge = debut
    musique?.saute(debut)
  }
  function touche(e: KeyboardEvent) {
    if (boutonVisible || e.repeat || (e.key !== 'Enter' && e.key !== ' ')) return
    // Un bouton (« Tout passer » des pages d'arrivée) garde sa touche.
    if ((e.target as Element | null)?.closest('button, a')) return
    e.preventDefault()
    suite()
  }

  onMount(() => {
    const annuler = new AbortController()
    const limite = setTimeout(() => annuler.abort(), ATTENTE_MAX)
    let trame = 0
    let demontee = false
    const debut = fixe ? deroule.bulles[0] : 0

    async function preparer() {
      const images = await chargerImagesRetour(annuler.signal)
      annuler.signal.throwIfAborted()
      pellicule = new Pellicule(images.barza)
      ombres = [URL.createObjectURL(images.ombreDos), URL.createObjectURL(images.ombreFace)]
      await Promise.allSettled([600, 800].map((g) => document.fonts.load(`${g} 18px 'Plus Jakarta Sans'`)))
      await pellicule.preparer(imageEn(debut))
    }
    const abandon = new Promise<never>((_, refuser) => {
      annuler.signal.addEventListener('abort', () => refuser(annuler.signal.reason), { once: true })
    })

    async function lancer() {
      await Promise.race([preparer(), abandon])
      clearTimeout(limite)
      if (demontee) return
      let avant = performance.now()
      horloge = debut
      musique?.saute(debut)
      onpret()
      const tic = (maintenant: number) => {
        horloge = (horloge ?? debut) + Math.min(0.1, Math.max(0, maintenant - avant) / 1000)
        avant = maintenant
        dessiner(horloge)
        musique?.avance(horloge)
        trame = requestAnimationFrame(tic)
      }
      trame = requestAnimationFrame(tic)
    }
    lancer().catch((err) => {
      if (demontee) return
      console.error('Scène du retour : images indisponibles', err)
      onpanne()
    })

    return () => {
      demontee = true
      clearTimeout(limite)
      annuler.abort()
      cancelAnimationFrame(trame)
      pellicule?.fermer()
      ombres?.forEach((o) => URL.revokeObjectURL(o))
    }
  })

  /** La bulle épouse ses lignes : sans cela, un texte sur deux lignes laisse du vide sur les côtés. */
  function ajuster(p: HTMLElement) {
    const portee = document.createRange()
    portee.selectNodeContents(p.firstElementChild!)
    const lignes = [...portee.getClientRects()]
    if (!lignes.length) return
    const echelle = p.getBoundingClientRect().width / p.offsetWidth || 1
    const large = (Math.max(...lignes.map((l) => l.right)) - Math.min(...lignes.map((l) => l.left))) / echelle
    const { paddingLeft, paddingRight } = getComputedStyle(p)
    p.style.width = `${Math.ceil(large + parseFloat(paddingLeft) + parseFloat(paddingRight)) + 4}px`
  }
</script>

<svelte:window onkeydown={touche} />

<!-- Le clavier passe par la fenêtre (Entrée ou Espace) : la scène entière est la zone à toucher. -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
<div class="retour" onclick={suite} bind:clientWidth={largeur} bind:clientHeight={hauteurPage}>
  <!-- Titre stable pour le lecteur d'écran et pour le focus (les bulles, elles, se renouvellent). -->
  <h2 class="titre" id={titleId} tabindex="-1">{bulles[0]}</h2>
  <div class="monde" class:cachee={horloge === null}>
    <div class="barza" style:width="{grand}px" style:height="{grand}px" style:transform="translate({(largeur - taille) / 2}px, {haut}px) scale({zoom})">
      {#if ombres}
        <img class="ombre" src={ombres[0]} alt="" style:opacity={sol ** 1.6 * (1 - face)} style:transform="scale({0.6 + 0.4 * sol})" />
        <img class="ombre" src={ombres[1]} alt="" style:opacity={sol ** 1.6 * face} style:transform="scale({0.6 + 0.4 * sol})" />
      {/if}
      <canvas bind:this={toile} width={TAILLE_IMAGE} height={TAILLE_IMAGE} style:transform="translateY({-hauteur * 100}%)"></canvas>
      <svg class="fx" viewBox="0 0 100 100" aria-hidden="true">{#if !fixe}{@html effetsRetour(deroule, instant)}{/if}</svg>
    </div>
    <div class="dit" style:bottom="{hauteurPage - haut - taille * MARGE_HUPPE + POINTE}px" aria-live="polite">
      <div class="souffle" style={styleBulle} bind:clientHeight={hauteurBulle}>
        {#key bulle}
          {#if bulle}
            <p class:grande={bulle === 1} {@attach ajuster}>
              <span>{bulles[bulle - 1]}</span>
              <svg viewBox="0 0 26 14" aria-hidden="true" style:margin-left="{-13 - taille * 0.055}px">
                <path d="M2 0L13 12L24 0" fill="#fffdf8" stroke="#e0d5c0" stroke-width="1.5" stroke-linejoin="round" />
                <path d="M1 -1H25V.6H1z" fill="#fffdf8" />
              </svg>
            </p>
          {/if}
        {/key}
      </div>
    </div>
  </div>

  <div class="bas" class:cachee={instant < deroule.liste} bind:clientHeight={hauteurBas}>
    <ul class:traduits={enTraduction}>
      {#each mots as mot, i (i)}
        <li style={styleMot(i)}>
          <b lang={langue} class="mot-sans-ligature">{mot.texte}</b>
          {#if mot.traduction}<span>{mot.traduction}</span>{/if}
        </li>
      {/each}
    </ul>
    <div class="actions" class:cachee={!boutonVisible} style:opacity={entreeBouton} style:transform="translateY({fixe ? 0 : (1 - entreeBouton) * 18}px)">
      <button class="btn block" onclick={onaction}>{bouton}</button>
      <button class="tard" onclick={onlater}>{plusTard}</button>
    </div>
  </div>
</div>

<style>
  /* Fond blanc dans tous les thèmes (demande de Léo) : les couleurs de la scène sont fixes, comme celles de ses images. */
  .retour {
    position: absolute; inset: 0; background: #fff; color: #2a1d16; overflow: hidden; container-type: size;
    cursor: pointer; user-select: none; -webkit-user-select: none; -webkit-tap-highlight-color: transparent; touch-action: manipulation;
  }
  .cachee { visibility: hidden; }
  .titre { position: absolute; width: 1px; height: 1px; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; font-size: 1px; }
  .titre:focus { outline: none; }
  .mot-sans-ligature { font-variant-ligatures: none; }
  .monde { position: absolute; inset: 0; }
  .barza { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  .ombre { position: absolute; inset: -25%; width: 150%; height: 150%; max-width: none; transform-origin: 48% 71%; }
  .fx { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }

  .dit { position: absolute; left: 0; right: 0; margin: auto; width: min(100cqw - 40px, 372px); }
  .souffle { display: flex; justify-content: center; transform-origin: 43% calc(100% + 14px); }
  .dit p {
    position: relative; margin: 0; max-width: 100%; padding: 14px 18px; background: #fffdf8; border: 1.5px solid #e0d5c0; border-radius: 18px;
    font-size: 18px; font-weight: 600; line-height: 1.4; text-align: center; text-wrap: balance; outline: none;
  }
  .dit p.grande { font-size: 21px; font-weight: 800; line-height: 1.25; }
  .dit svg { position: absolute; left: 50%; top: calc(100% - 1.5px); width: 26px; height: 14px; overflow: visible; }

  .bas { position: absolute; left: 0; right: 0; bottom: 0; max-width: 480px; margin: auto; padding: 0 20px calc(8px + env(safe-area-inset-bottom)); }
  ul { list-style: none; margin: 0 0 22px; padding: 0; display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; }
  li { background: #f7f0e1; border-radius: 14px; padding: 11px 17px; transform-origin: 50% 0; }
  li b { font-size: 18px; font-weight: 800; line-height: 1.3; }
  ul.traduits { flex-direction: column; flex-wrap: nowrap; align-items: stretch; gap: 0; }
  .traduits li { display: flex; justify-content: space-between; align-items: baseline; gap: 16px; background: #fffdf8; border: 1.5px solid #e0d5c0; border-width: 0 1.5px 1.5px; border-bottom-color: #eee5d4; border-radius: 0; padding: 11px 18px; }
  .traduits li:first-child { border-top-width: 1.5px; border-radius: 16px 16px 0 0; }
  .traduits li:last-child { border-bottom-color: #e0d5c0; border-radius: 0 0 16px 16px; }
  .traduits b { font-size: 17px; }
  .traduits span { font-size: 15px; font-weight: 600; color: #6b5a4c; text-align: right; }

  .actions .btn { min-height: 60px; font-family: var(--font-title); font-size: 19px; }
  .tard { display: block; margin: 2px auto 0; min-height: 48px; padding: 0 20px; background: none; border: 0; color: #6b5a4c; font: inherit; font-weight: 700; font-size: 15px; cursor: pointer; }

  @container (max-height: 700px) {
    .dit p { font-size: 16px; padding: 11px 16px; }
    .dit p.grande { font-size: 18px; }
    ul { gap: 8px; margin-bottom: 14px; }
    li { padding: 7px 13px; }
    li b { font-size: 16px; }
    .traduits li { padding: 7px 14px; }
    .actions .btn { min-height: 54px; font-size: 18px; }
  }
</style>
