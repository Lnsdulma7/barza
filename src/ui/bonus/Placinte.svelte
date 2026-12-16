<script lang="ts">
  // Plăcintele Bunicii : Bunica dicte une recette, on touche les ingrédients pour remplir le bol, puis « Au four ! ».
  import { buildRecette, INGREDIENTS, PLACINTE_ROUNDS, placinteWon, recetteOk, type Recette } from '../../engine/bonus'
  import { seededRng } from '../../engine/quiz'
  import { speakAlly } from '../voyage/assets'
  import { feedback } from '../sfx'
  import { verdictTitle, type Title } from '../../engine/praise'
  import type { Retenir } from '../minijeu/assets'

  let { onend, onquit }: { onend: (r: { won: boolean; sub: string; retenir: Retenir[] }) => void; onquit: () => void } = $props()
  const rng = seededRng(Date.now())
  const recettes: Recette[] = Array.from({ length: PLACINTE_ROUNDS }, (_, k) => buildRecette(rng, k))
  let i = $state(0)
  let right = $state(0)
  let got = $state<Record<string, number>>({})
  let done = $state<boolean | undefined>(undefined)
  let showFr = $state(false)
  let r = $derived(recettes[i])
  const missed: Retenir[] = []
  let combo = 0
  let title = $state<Title | undefined>(undefined)
  function judge(good: boolean) {
    combo = good ? combo + 1 : 0
    title = verdictTitle(good ? 'juste' : 'faux', combo)
    feedback(good ? 'juste' : 'faux')
  }
  $effect(() => { void i; got = {}; done = undefined; showFr = false; setTimeout(() => speakAlly('bunica', recettes[i].ro), 300) })

  const add = (id: string, d: number) => { if (done === undefined) got = { ...got, [id]: Math.max(0, Math.min(9, (got[id] ?? 0) + d)) } }
  function bake() {
    if (done !== undefined) return
    done = recetteOk(r, got)
    judge(done)
    if (done) right++
    else if (missed.length < 3) missed.push({ ro: r.ro, note: r.fr })
  }
  function next() {
    if (i + 1 >= PLACINTE_ROUNDS) onend({ won: placinteWon(right), sub: `${right} recette${right > 1 ? 's' : ''} sur ${PLACINTE_ROUNDS}`, retenir: missed.length ? missed : [{ ro: 'doi / două', note: 'masculin / féminin et neutre pluriel' }] })
    else i++
  }
  let bowl = $derived(INGREDIENTS.flatMap((g) => Array(got[g.id] ?? 0).fill(g.icon)).join(''))
</script>

<section class="g">
  <div class="top"><span class="n">{i + 1}/{PLACINTE_ROUNDS}</span><button class="x" aria-label="Quitter" onclick={onquit}>✕</button></div>
  <span class="label">Mets dans le bol ce que dit Bunica</span>
  <div class="card say" lang="ro"><b>{r.ro}</b>
    <span class="row"><button class="mini" onclick={() => speakAlly('bunica', r.ro)}>🔊 Réécouter</button><button class="mini" onclick={() => (showFr = !showFr)}>{showFr ? 'Cacher' : 'Voir'} le français</button></span>
    {#if showFr}<span class="muted fr">{r.fr}</span>{/if}
  </div>
  <div class="bowl" aria-label="Le bol">{bowl || '·'}</div>
  <div class="ings">
    {#each INGREDIENTS as g}
      <div class="ing">
        <button class="add" onclick={() => add(g.id, 1)} aria-label="Ajouter {g.sg}"><span class="ic">{g.icon}</span><span lang="ro" class="nm">{g.pl}</span></button>
        <span class="cnt"><button class="pm" onclick={() => add(g.id, -1)} aria-label="Enlever {g.sg}">−</button><b>{got[g.id] ?? 0}</b></span>
      </div>
    {/each}
  </div>
  <div class="grow"></div>
  {#if done !== undefined}
    <div class="card fb" class:ko={!done}><b lang={title?.lang}>{title?.text}</b> <span lang="ro">{r.ro}</span> <span class="muted">— {r.fr}</span></div>
    <button class="btn block" onclick={next}>{i + 1 >= PLACINTE_ROUNDS ? 'Terminer' : 'Continuer'}</button>
  {:else}
    <button class="btn block" onclick={bake}>Au four !</button>
  {/if}
</section>

<style>
  .g { display: flex; flex-direction: column; gap: 10px; min-height: calc(100dvh - 32px); }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .n { font-size: 13px; color: var(--text-2); font-weight: 600; }
  .x { width: 44px; height: 44px; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ocre); }
  .say { padding: 14px; display: flex; flex-direction: column; gap: 8px; font-size: 18px; line-height: 1.45; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; }
  .mini { min-height: 36px; padding: 0 12px; border-radius: 999px; background: var(--surface-2); border: 1px solid var(--line); color: var(--text); font: inherit; font-size: 13px; cursor: pointer; }
  .fr { font-size: 14px; }
  .bowl { min-height: 96px; border-radius: 0 0 90px 90px; background: radial-gradient(ellipse at 50% 0%, #6E4A2E, #3A2A1E); border: 2px solid #8A6440; display: grid; place-items: center; font-size: 28px; padding: 8px 18px; word-break: break-all; text-align: center; }
  .ings { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .ing { display: flex; flex-direction: column; gap: 4px; align-items: stretch; }
  .add { display: flex; flex-direction: column; align-items: center; gap: 2px; min-height: 76px; border-radius: 14px; background: var(--surface); border: 1px solid var(--line); color: var(--text); cursor: pointer; font: inherit; }
  .add:active { transform: scale(.96); }
  .ic { font-size: 28px; } .nm { font-size: 13px; font-weight: 700; }
  .cnt { display: flex; align-items: center; justify-content: center; gap: 10px; font-size: 15px; }
  .pm { width: 40px; height: 36px; border-radius: 10px; background: var(--surface-2); border: 1px solid var(--line); color: var(--text); font-size: 18px; cursor: pointer; }
  .grow { flex: 1; }
  .fb { padding: 12px 14px; border-left: 4px solid #9CCB7A; } .fb.ko { border-left-color: var(--accent); }
  .muted { color: var(--text-2); }
</style>
