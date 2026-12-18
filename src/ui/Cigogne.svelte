<script lang="ts">
  // Cigogne en pixel art « Doux » 64 px (validé par Léo le 2026-12-18) : feuilles d'images animées,
  // dessinées sur une toile à l'échelle entière (pixels nets). Accessoire = calque par humeur et par image.
  import { liveQuery } from 'dexie'
  import { db } from '../db/db'
  import { ACCESSOIRES } from './accessoires'
  import { cri } from './sfx'
  import { isMartie } from '../engine/succes'
  import { SPRITE_CIGOGNE, framesCigogne, calqueAccessoire, type Humeur } from './cigogne-sprites'
  export type { Humeur } from './cigogne-sprites'

  const LABELS: Record<Humeur, string> = {
    contente: 'La cigogne est contente',
    encourage: 'La cigogne t’encourage',
    surprise: 'La cigogne est surprise',
    fiere: 'La cigogne est fière',
    endormie: 'La cigogne dort',
    triste: 'La cigogne est triste',
    hourra: 'La cigogne lève les ailes pour t’encourager',
  }

  // `accessoire` : absent = celui que porte la cigogne (profil), `null` = aucun.
  // `touchable` : on peut la toucher, elle sautille et claque du bec (v0.12.1, écrans d'accueil).
  let { humeur = 'encourage', taille = 140, accessoire, touchable = false }: { humeur?: Humeur; taille?: number; accessoire?: string | null; touchable?: boolean } = $props()
  let poke = $state(false)
  function touch() {
    cri()
    poke = false
    requestAnimationFrame(() => (poke = true))
  }
  const profile = liveQuery(() => db.profile.get('me'))
  let worn = $derived(accessoire === undefined ? $profile?.accessory : accessoire ?? undefined)
  // Le mărțișor se porte en mars seulement (VALIDÉ : « porté tout le mois »).
  let acc = $derived(worn === 'martisor' && accessoire === undefined && !isMartie(new Date()) ? undefined : worn)
  let label = $derived(LABELS[humeur] + (acc && acc in ACCESSOIRES ? `, avec ${ACCESSOIRES[acc as keyof typeof ACCESSOIRES].avec ?? 'son ' + ACCESSOIRES[acc as keyof typeof ACCESSOIRES].nom.toLowerCase()}` : ''))

  // Taille : la toile (88 px, marges comprises) est agrandie d'un facteur entier de pixels de l'écran,
  // pour que la cigogne garde la même place qu'avant (boîte taille × 33/32) et des pixels nets.
  const C = 88
  let dpr = $state(typeof window === 'undefined' ? 1 : window.devicePixelRatio || 1)
  let cssW = $derived(Math.max(1, Math.round((taille * 1.16 * dpr) / C)) * C / dpr)

  let canvas = $state<HTMLCanvasElement>()
  $effect(() => {
    const cv = canvas
    if (!cv) return
    const g = cv.getContext('2d')
    if (!g) return
    const info = framesCigogne(humeur)
    const base = new Image(); base.src = SPRITE_CIGOGNE[humeur]
    const lay = acc ? calqueAccessoire(acc, humeur) : undefined
    const over = lay ? Object.assign(new Image(), { src: lay }) : undefined
    const still = () => document.documentElement.classList.contains('reduce-motion') || matchMedia('(prefers-reduced-motion: reduce)').matches
    let f = 0, tick = 0, timer: ReturnType<typeof setInterval> | undefined
    const draw = (i: number, blink = false) => {
      g.clearRect(0, 0, C, C)
      g.imageSmoothingEnabled = false
      if (base.complete && base.naturalWidth) g.drawImage(base, (blink ? info.frames : i) * C, 0, C, C, 0, 0, C, C)
      if (over?.complete && over.naturalWidth) g.drawImage(over, i * C, 0, C, C, 0, 0, C, C)
    }
    const start = () => {
      draw(0)
      if (still()) return
      timer = setInterval(() => {
        if (document.hidden) return
        tick++
        if (info.blink && tick % 17 === 0) return draw(0, true)
        f = (f + 1) % info.frames
        draw(f)
      }, info.ms)
    }
    let pending = 1 + (over ? 1 : 0)
    const ready = () => { if (--pending === 0) start() }
    for (const im of over ? [base, over] : [base]) {
      if (im.complete && im.naturalWidth) ready()
      else { im.onload = ready; im.onerror = ready }
    }
    return () => { if (timer) clearInterval(timer) }
  })
</script>

<svelte:window onresize={() => (dpr = window.devicePixelRatio || 1)} />

{#if touchable}
  <button class="cigogne touch" class:poke aria-label="{label}. Touche-la pour qu’elle claque du bec." style:width="{taille}px" onclick={touch} onanimationend={() => (poke = false)}>
    <canvas bind:this={canvas} width={C} height={C} style:width="{cssW}px" style:height="{cssW}px" style:bottom="{-cssW * 13.6 / C}px" style:margin-left="{-cssW / 2}px"></canvas>
  </button>
{:else}
  <div class="cigogne" role="img" aria-label={label} style:width="{taille}px">
    <canvas bind:this={canvas} width={C} height={C} style:width="{cssW}px" style:height="{cssW}px" style:bottom="{-cssW * 13.6 / C}px" style:margin-left="{-cssW / 2}px"></canvas>
  </div>
{/if}

<style>
  .cigogne { aspect-ratio: 32 / 33; position: relative; }
  .cigogne canvas { position: absolute; left: 50%; image-rendering: pixelated; image-rendering: crisp-edges; pointer-events: none; }
  .touch { display: block; flex: none; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; transform-origin: 50% 100%; }
  .touch.poke { animation: poke .45s ease-out; }
  @keyframes poke { 0% { transform: none; } 25% { transform: translateY(-10px) rotate(-6deg) scale(1.04, .97); } 55% { transform: rotate(4deg); } 80% { transform: rotate(-2deg); } 100% { transform: none; } }
  :global(.reduce-motion) .touch.poke { animation: none; }
</style>
