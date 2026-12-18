<script lang="ts">
  // Hora perechilor : memory. 12 cartes (6 mots roumains, 6 traductions) ; deux cartes retournées, paire = elles restent ;
  // la voix lit le mot roumain une fois au match. Gagné avec au plus 10 essais ratés.
  import { buildHora, horaMaxMisses, horaWon, type HoraCard } from '../../engine/bonus'
  import type { Palier } from '../../engine/palier'
  import { seededRng } from '../../engine/quiz'
  import type { CardItem } from '../../engine/packs'
  import { speakRo } from '../speech'
  import { feedback } from '../sfx'
  import type { Retenir } from '../minijeu/assets'

  let { items, seen, palier = 2, onend, onquit }: { items: CardItem[]; seen: Set<string>; palier?: Palier; onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void; onquit: () => void } = $props()
  const cards: HoraCard[] = buildHora(items, seen, seededRng(Date.now()), palier)
  const MAX_MISSES = horaMaxMisses(palier)
  let open = $state<number[]>([])
  let matched = $state<Set<number>>(new Set())
  let misses = $state(0)
  let busy = $state(false)
  const wrong: Retenir[] = []

  function flip(c: HoraCard) {
    if (busy || open.includes(c.id) || matched.has(c.id)) return
    open = [...open, c.id]
    if (open.length < 2) return
    const [a, b] = open.map((id) => cards[id])
    busy = true
    if (a.itemId === b.itemId) {
      setTimeout(() => {
        matched = new Set([...matched, a.id, b.id])
        open = []
        busy = false
        feedback('paire')
        speakRo((a.side === 'ro' ? a : b).text)
        if (matched.size === cards.length) finish()
      }, 350)
    } else {
      misses++
      feedback('faux')
      const ro = a.side === 'ro' ? a : b.side === 'ro' ? b : undefined
      if (ro && wrong.length < 3) wrong.push({ ro: ro.text, note: cards.find((x) => x.itemId === ro.itemId && x.side === 'fr')!.text })
      setTimeout(() => { open = []; busy = false }, 800)
    }
  }
  function finish() {
    const retenir = wrong.length ? wrong : [{ ro: cards.find((c) => c.side === 'ro')!.text, note: cards.find((c) => c.side === 'fr')!.text }]
    setTimeout(() => onend({ won: horaWon(misses, MAX_MISSES), parfait: misses === 0, sub: `${cards.length / 2} paires · ${misses} essai${misses > 1 ? 's' : ''} raté${misses > 1 ? 's' : ''}`, retenir }), 600)
  }
  $effect(() => { if (misses > MAX_MISSES && !busy) finish() })
</script>

<section class="g">
  <div class="top"><span class="n">{matched.size / 2}/{cards.length / 2} paires · {misses}/{MAX_MISSES} ratés</span><button class="x" aria-label="Quitter" onclick={onquit}>✕</button></div>
  <span class="label">Retourne deux cartes : un mot roumain et sa traduction</span>
  <div class="grid" style:--cols={cards.length > 12 ? 4 : 3}>
    {#each cards as c (c.id)}
      {@const up = open.includes(c.id) || matched.has(c.id)}
      <button class="card3" class:up class:done={matched.has(c.id)} class:bad={open.length === 2 && open.includes(c.id) && busy && !matched.has(c.id)} onclick={() => flip(c)} aria-label={up ? c.text : 'Carte cachée'}>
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
  .card3 { aspect-ratio: 1 / 1.05; border-radius: 10px; border: 2px solid var(--ocre); padding: 4px; display: grid; place-items: center; text-align: center; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer;
    background: repeating-linear-gradient(45deg, #C4402F 0 6px, #A6352A 6px 12px); color: #1c140c; word-break: break-word; }
  .card3.up { background: #F6EEE4; border-color: #B48CE6; }
  .card3.done { background: color-mix(in srgb, var(--juste) 35%, var(--surface)); border-color: transparent; color: #fff; animation: pop .35s cubic-bezier(.3, 1.6, .5, 1); }
  .card3.bad { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); border-color: transparent; color: #fff; }
  @keyframes pop { 0% { transform: scale(1); } 50% { transform: scale(1.12); } 100% { transform: scale(1); } }
  :global(.reduce-motion) .card3.done { animation: none; }
  .hint { font-size: 12px; margin: 0; } .muted { color: var(--text-2); }
</style>
