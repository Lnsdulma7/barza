<script lang="ts">
  import SonIcone from '../SonIcone.svelte'
  // La drum (Nea Nicu) : on écoute l'itinéraire, puis on touche la case d'arrivée sur le plan.
  import { buildDrum, DRUM_ROUNDS, drumWon, GRID, PLACE_NAMES, type Route } from '../../engine/bonus'
  import { seededRng } from '../../engine/quiz'
  import { speakAlly } from '../voyage/assets'
  import { feedback } from '../sfx'
  import { verdictTitle, type Title } from '../../engine/praise'
  import Cigogne from '../Cigogne.svelte'
  import type { Retenir } from '../minijeu/assets'
  import type { Palier } from '../../engine/palier'

  let { palier = 2, onend, onquit }: { palier?: Palier; onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void; onquit: () => void } = $props()
  const routes: Route[] = buildDrum(seededRng(Date.now()), palier)
  let i = $state(0)
  let right = $state(0)
  let tapped = $state<[number, number] | undefined>(undefined)
  let showFr = $state(false)
  // Palier 3 : pas de traduction française ; palier 4 : le texte roumain est masqué aussi (écoute seule).
  let showRo = $state(false)
  const frOk = palier < 3
  const roHidden = palier >= 4
  let r = $derived(routes[i])
  const missed: Retenir[] = []
  let combo = 0
  let title = $state<Title | undefined>(undefined)
  function judge(good: boolean) {
    combo = good ? combo + 1 : 0
    title = verdictTitle(good ? 'juste' : 'faux', combo)
    feedback(good ? 'juste' : 'faux')
  }
  // Bâtiments décoratifs : la case d'arrivée ne se distingue JAMAIS des autres avant le choix (ni couleur, ni texte) ;
  // elle ne révèle le lieu qu'après le toucher. Aucune autre case ne porte le nom du lieu cherché.
  const lieuxLibres = (rt: Route) => PLACE_NAMES.filter((n) => n.toLowerCase() !== rt.place.toLowerCase())
  const isDeco = (x: number, y: number) => (x + y) % 3 === 1 && (x + 2 * y) % 2 === 0
  const deco = (x: number, y: number, rt: Route, revealed: boolean) => {
    if (revealed && x === rt.end[0] && y === rt.end[1]) return rt.place[0].toUpperCase() + rt.place.slice(1)
    if (!isDeco(x, y)) return ''
    const libres = lieuxLibres(rt)
    return libres[(x * 3 + y) % libres.length]
  }
  $effect(() => { void i; showFr = false; showRo = false; tapped = undefined; setTimeout(() => speakAlly('nicu', routes[i].ro), 300) })
  const ok = $derived(!!tapped && tapped[0] === r.end[0] && tapped[1] === r.end[1])

  function tap(x: number, y: number) {
    if (tapped) return
    tapped = [x, y]
    const good = x === r.end[0] && y === r.end[1]
    judge(good)
    if (good) right++
    else if (missed.length < 3) missed.push({ ro: r.ro, note: r.fr })
  }
  function next() {
    if (i + 1 >= DRUM_ROUNDS) onend({ won: drumWon(right), parfait: right === DRUM_ROUNDS, sub: `${right} itinéraire${right > 1 ? 's' : ''} sur ${DRUM_ROUNDS}`, retenir: missed.length ? missed : [{ ro: 'drept înainte · la dreapta · la stânga', note: 'tout droit · à droite · à gauche' }] })
    else { title = undefined; i++ }
  }
</script>

<section class="g">
  <div class="top"><span class="n">{i + 1}/{DRUM_ROUNDS}</span><button class="x" aria-label="Quitter" onclick={onquit}>✕</button></div>
  <span class="label">Écoute et suis le chemin, puis touche l’arrivée</span>
  <div class="card say" lang="ro">{#if !roHidden || showRo || tapped}<b>{r.ro}</b>{:else}<b class="muted">Écoute bien…</b>{/if}
    <span class="row"><button class="mini" onclick={() => speakAlly('nicu', r.ro)}><SonIcone size={16} /> Réécouter</button>{#if roHidden && !showRo}<button class="mini" onclick={() => (showRo = true)}>Voir le texte</button>{/if}{#if frOk || tapped}<button class="mini" onclick={() => (showFr = !showFr)}>{showFr ? 'Cacher' : 'Voir'} le français</button>{/if}</span>
    {#if showFr}<span class="muted fr">{r.fr}</span>{/if}
  </div>
  <div class="grid" style:--n={GRID}>
    {#each Array(GRID) as _, y}{#each Array(GRID) as __, x}
      {@const d = deco(x, y, r, !!tapped)}
      {@const isStart = x === r.start[0] && y === r.start[1]}
      {@const isEnd = x === r.end[0] && y === r.end[1]}
      <button class="cell" class:lieu={!!d} class:start={isStart} class:good={tapped && isEnd} class:bad={tapped && !ok && tapped[0] === x && tapped[1] === y} disabled={!!tapped} aria-label={isStart ? 'Départ' : `Case ${x + 1}, ${y + 1}`} onclick={() => tap(x, y)}>
        {#if isStart}<Cigogne humeur="contente" taille={34} />{:else if d}<span lang="ro">{d}</span>{/if}
      </button>
    {/each}{/each}
  </div>
  <p class="muted hint">Barza part en bas à gauche, face au nord (en haut).</p>
  <div class="grow"></div>
  {#if tapped}
    <div class="feedback" class:faux={!ok} role="status">
      <span class="v-title" lang={title?.lang}>{title?.text}</span>
      <span>{ok ? 'C’est bien là.' : 'L’arrivée est la case marquée en vert.'}</span>
      <button class="btn block" onclick={next}>{i + 1 >= DRUM_ROUNDS ? 'Terminer' : 'Continuer'}</button>
    </div>
  {/if}
</section>

<style>
  .g { display: flex; flex-direction: column; gap: 10px; min-height: calc(100dvh - 32px); }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .n { font-size: 13px; color: var(--text-2); font-weight: 600; }
  .x { width: 44px; height: 44px; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .say { padding: 14px; display: flex; flex-direction: column; gap: 8px; font-size: 17px; line-height: 1.45; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; }
  .mini { min-height: 36px; padding: 0 12px; border-radius: 999px; background: var(--surface-2); border: 0; color: var(--text); font: inherit; font-size: 13px; cursor: pointer; }
  .fr { font-size: 14px; }
  .grid { display: grid; grid-template-columns: repeat(var(--n), 1fr); gap: 5px; }
  .cell { aspect-ratio: 1; border-radius: 10px; border: 1px solid var(--line); background: var(--surface); display: grid; place-items: center; padding: 0; font-size: 10px; font-weight: 700; line-height: 1.1; color: var(--text-2); cursor: pointer; text-align: center; overflow: hidden; }
  .cell.lieu { background: #3A2A1E; border-color: #5E4630; color: #D8C9B8; }
  .cell.start { background: var(--surface-2); border-color: var(--ocre); }
  .cell.good { background: color-mix(in srgb, var(--juste) 35%, var(--surface)); border-color: transparent; color: #fff; }
  .cell.bad { background: color-mix(in srgb, var(--accent) 30%, var(--surface)); border-color: transparent; }
  .hint { font-size: 12px; margin: 0; }
  .grow { flex: 1; }
  .muted { color: var(--text-2); }
</style>
