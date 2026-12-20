<script lang="ts">
  // Hora perechilor : memory. 12 cartes (6 mots roumains, 6 traductions) ; deux cartes retournées, paire = elles restent ;
  // la voix lit le mot roumain une fois au match. Gagné avec au plus 10 essais ratés.
  import { buildHora, horaMaxMisses, horaWon, type HoraCard } from '../../engine/bonus'
  import type { Palier } from '../../engine/palier'
  import { seededRng } from '../../engine/quiz'
  import type { CardItem } from '../../engine/packs'
  import { speakRo } from '../speech'
  import { feedback, pairFeedback } from '../sfx'
  import { centerOf, collide, superFinal, supernova } from '../fx/boom'
  import type { Retenir } from '../minijeu/assets'

  let { items, seen, palier = 2, onend, onquit }: { items: CardItem[]; seen: Set<string>; palier?: Palier; onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void; onquit: () => void } = $props()
  const cards: HoraCard[] = buildHora(items, seen, seededRng(Date.now()), palier)
  const MAX_MISSES = horaMaxMisses(palier)
  let open = $state<number[]>([])
  let matched = $state<Set<number>>(new Set())
  let misses = $state(0)
  let busy = $state(false)
  /** Les deux cartes ouvertes ne vont pas ensemble : elles passent en rouge (et pas pendant la collision d'une vraie paire). */
  let wrongOpen = $state(false)
  let gridEl = $state<HTMLElement | undefined>(undefined)
  const els: (HTMLElement | undefined)[] = []
  const wrong: Retenir[] = []

  function flip(c: HoraCard) {
    if (busy || open.includes(c.id) || matched.has(c.id)) return
    open = [...open, c.id]
    if (open.length < 2) return
    const [a, b] = open.map((id) => cards[id])
    busy = true
    if (a.itemId === b.itemId) {
      setTimeout(() => {
        // Collision (v0.58) : les deux cartes foncent au centre du plateau et s'y percutent, puis reviennent en vert.
        const k = matched.size / 2
        const last = matched.size + 2 === cards.length
        const at = gridEl ? centerOf(gridEl) : { x: innerWidth / 2, y: innerHeight / 2 }
        const pair = [els[a.id], els[b.id]].filter((x): x is HTMLElement => !!x)
        collide(pair, at, 380, () => {
          matched = new Set([...matched, a.id, b.id])
          open = []
          void pairFeedback(k)
          supernova(at, k, gridEl)
          speakRo((a.side === 'ro' ? a : b).text)
          if (last) {
            // Final : les 12 cartes foncent ensemble au centre, supernova géante.
            setTimeout(() => collide(els.filter((x): x is HTMLElement => !!x), at, 650, () => { superFinal(at, misses === 0, gridEl); finish(1800) }), 700)
          } else busy = false
        })
      }, 350)
    } else {
      misses++
      wrongOpen = true
      feedback('faux')
      const ro = a.side === 'ro' ? a : b.side === 'ro' ? b : undefined
      if (ro && wrong.length < 3) wrong.push({ ro: ro.text, note: cards.find((x) => x.itemId === ro.itemId && x.side === 'fr')!.text })
      setTimeout(() => { open = []; wrongOpen = false; busy = false }, 800)
    }
  }
  function finish(delay = 600) {
    const retenir = wrong.length ? wrong : [{ ro: cards.find((c) => c.side === 'ro')!.text, note: cards.find((c) => c.side === 'fr')!.text }]
    setTimeout(() => onend({ won: horaWon(misses, MAX_MISSES), parfait: misses === 0, sub: `${cards.length / 2} paires · ${misses} essai${misses > 1 ? 's' : ''} raté${misses > 1 ? 's' : ''}`, retenir }), delay)
  }
  $effect(() => { if (misses > MAX_MISSES && !busy) finish() })
</script>

<section class="g">
  <div class="top"><span class="n">{matched.size / 2}/{cards.length / 2} paires · {misses}/{MAX_MISSES} ratés</span><button class="x" aria-label="Quitter" onclick={onquit}>✕</button></div>
  <span class="label">Retourne deux cartes : un mot roumain et sa traduction</span>
  <div class="grid" style:--cols={cards.length > 12 ? 4 : 3} bind:this={gridEl}>
    {#each cards as c (c.id)}
      {@const up = open.includes(c.id) || matched.has(c.id)}
      <button class="card3" bind:this={els[c.id]} class:back={!up} class:up class:done={matched.has(c.id)} class:bad={wrongOpen && open.includes(c.id)} onclick={() => flip(c)} aria-label={up ? c.text : 'Carte cachée'}>
        {#if up}<span lang={c.side === 'ro' ? 'ro' : 'fr'}>{c.text}</span>{/if}
      </button>
    {/each}
  </div>
  <p class="muted hint">La voix lit le mot roumain quand tu trouves une paire.</p>
</section>

<style>
  .g { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px); }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .n { font-size: 13px; color: var(--text-2); font-weight: 600; }
  .x { width: 44px; height: 44px; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .grid { display: grid; grid-template-columns: repeat(var(--cols, 3), 1fr); gap: 8px; }
  /* Cartes vives (v0.58, choix de Léo) : dos corail à un seul pli, carte retournée en or lumineux, paire trouvée en vert. */
  .card3 { aspect-ratio: 1 / 1.05; border-radius: 12px; border: 0; padding: 4px; display: grid; place-items: center; text-align: center; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer;
    background: linear-gradient(112deg, #f0604f 0 58%, #d6463a 58%); color: #fff; word-break: break-word; position: relative; }
  .card3.back::after { content: ''; position: absolute; left: 50%; top: 50%; width: 16px; height: 16px; transform: translate(-50%, -50%) rotate(45deg); background: linear-gradient(135deg, #fff 50%, #f3dcd6 50%); border-radius: 2px; pointer-events: none; }
  .card3.up { background: #ffc83d; color: #2a1d16; box-shadow: 0 0 0 3px #ffd96b, 0 0 24px 5px #ffd96b; animation: allume .4s cubic-bezier(.3, 1.6, .5, 1); }
  .card3.done { background: #2f5e2c; color: #c6f0b8; box-shadow: none; animation: none; }
  :global(:root[data-theme="ivoire"]) .card3.done { background: #d9f3cb; color: #245c18; }
  .card3.bad { background: #e8574a; color: #fff; box-shadow: none; }
  @keyframes allume { 0% { transform: scale(1); filter: brightness(1.8); } 45% { transform: scale(1.08); filter: brightness(1.25); } 100% { transform: scale(1); filter: none; } }
  :global(.reduce-motion) .card3.up { animation: none; }
  @media (prefers-reduced-motion: reduce) { .card3.up { animation: none; } }
  .hint { font-size: 12px; margin: 0; } .muted { color: var(--text-2); }
</style>
