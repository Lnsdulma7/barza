<script lang="ts">
  import SonIcone from '../SonIcone.svelte'
  // Plăcintele Bunicii : Bunica dicte une recette, on touche les ingrédients pour remplir le bol, puis « Au four ! ».
  import { buildRecette, INGREDIENTS, PLACINTE_ROUNDS, placinteWon, recetteOk, type Recette } from '../../engine/bonus'
  import { seededRng } from '../../engine/quiz'
  import { speakAlly } from '../voyage/assets'
  import { feedback } from '../sfx'
  import { verdictTitle, type Title } from '../../engine/praise'
  import type { Retenir } from '../minijeu/assets'
  import { allySprite } from '../voyage/assets'
  import { LEGUMES } from './legumes'
  import type { Palier } from '../../engine/palier'

  let { palier = 2, onend, onquit }: { palier?: Palier; onend: (r: { won: boolean; parfait?: boolean; sub: string; retenir: Retenir[] }) => void; onquit: () => void } = $props()
  const rng = seededRng(Date.now())
  const recettes: Recette[] = Array.from({ length: PLACINTE_ROUNDS }, (_, k) => buildRecette(rng, k, palier))
  let i = $state(0)
  let right = $state(0)
  let got = $state<Record<string, number>>({})
  let done = $state<boolean | undefined>(undefined)
  let showFr = $state(false)
  // Palier 4 : le texte de la recette est masqué (écoute seule), on peut le révéler.
  let showRo = $state(false)
  const roHidden = palier >= 4
  let r = $derived(recettes[i])
  const missed: Retenir[] = []
  let combo = 0
  let title = $state<Title | undefined>(undefined)
  function judge(good: boolean) {
    combo = good ? combo + 1 : 0
    title = verdictTitle(good ? 'juste' : 'faux', combo)
    feedback(good ? 'juste' : 'faux')
  }
  $effect(() => { void i; got = {}; done = undefined; showFr = false; showRo = false; setTimeout(() => speakAlly('bunica', recettes[i].ro), 300) })

  const add = (id: string, d: number) => { if (done === undefined) got = { ...got, [id]: Math.max(0, Math.min(9, (got[id] ?? 0) + d)) } }
  function bake() {
    if (done !== undefined) return
    done = recetteOk(r, got)
    judge(done)
    if (done) right++
    else if (missed.length < 3) missed.push({ ro: r.ro, note: r.fr })
  }
  function next() {
    if (i + 1 >= PLACINTE_ROUNDS) onend({ won: placinteWon(right), parfait: right === PLACINTE_ROUNDS, sub: `${right} recette${right > 1 ? 's' : ''} sur ${PLACINTE_ROUNDS}`, retenir: missed.length ? missed : [{ ro: 'doi / două', note: 'masculin / féminin et neutre pluriel' }] })
    else i++
  }
  // Contenu du bol : une pile de petits légumes qui se chevauchent (au plus 12 visibles), position fixe par rang.
  let pile = $derived(INGREDIENTS.flatMap((g) => Array.from({ length: got[g.id] ?? 0 }, () => g.id)).slice(0, 12))
  const SPOT = [[50, 64], [32, 68], [68, 68], [41, 52], [59, 52], [22, 62], [78, 62], [50, 40], [30, 48], [70, 48], [40, 36], [60, 36]]
</script>

<section class="g">
  <div class="top">
    <span class="n" aria-label="Recette {i + 1} sur {PLACINTE_ROUNDS}">{#each Array(PLACINTE_ROUNDS) as _, k}<i class="dot" class:cur={k === i} class:ok={k < i}></i>{/each}</span>
    <button class="x" aria-label="Quitter" onclick={onquit}>✕</button>
  </div>
  <div class="dit">
    <img class="px bun" src={allySprite('bunica', done === undefined ? 'parle' : done ? 'content' : 'pensif')} alt="Bunica" width="84" height="90" />
    <div class="bulle" lang="ro">{#if !roHidden || showRo || done !== undefined}<b>{r.ro}</b>{:else}<b class="muted">Écoute bien…</b>{/if}
      <span class="row"><button class="mini" onclick={() => speakAlly('bunica', r.ro)}><SonIcone size={16} /> Réécouter</button>{#if roHidden && !showRo && done === undefined}<button class="mini" onclick={() => (showRo = true)}>Voir le texte</button>{/if}<button class="mini" onclick={() => (showFr = !showFr)}>{showFr ? 'Cacher' : 'Voir'} le français</button></span>
      {#if showFr}<span class="muted fr">{r.fr}</span>{/if}
    </div>
  </div>
  <div class="bol" role="img" aria-label="Le bol">
    <div class="pile">{#each pile as id, k (k)}<span class="v" style:left="{SPOT[k][0]}%" style:top="{SPOT[k][1]}%" style:--r="{(k * 37) % 40 - 20}deg">{@html LEGUMES[id]}</span>{/each}</div>
    <div class="coque"><i class="broderie"></i></div>
  </div>
  <div class="planche">
    {#each INGREDIENTS as g}
      <div class="ing">
        <button class="add" class:has={(got[g.id] ?? 0) > 0} onclick={() => add(g.id, 1)} aria-label="Ajouter {g.sg}"><span class="ill">{@html LEGUMES[g.id]}</span>{#if (got[g.id] ?? 0) > 0}<b class="badge">{got[g.id]}</b>{/if}</button>
        <button class="pm" onclick={() => add(g.id, -1)} disabled={(got[g.id] ?? 0) === 0} aria-label="Enlever {g.sg}">−</button>
      </div>
    {/each}
  </div>
  <div class="grow"></div>
  {#if done !== undefined}
    <div class="feedback" class:faux={!done} role="status">
      <span class="v-title" lang={title?.lang}>{title?.text}</span>
      <span><span lang="ro">{r.ro}</span> <span class="muted">— {r.fr}</span></span>
      <button class="btn block" onclick={next}>{i + 1 >= PLACINTE_ROUNDS ? 'Terminer' : 'Continuer'}</button>
    </div>
  {:else}
    <button class="btn block" onclick={bake}>Au four !</button>
  {/if}
</section>

<style>
  .g { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px); }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .n { display: flex; gap: 6px; }
  .dot { width: 10px; height: 10px; border-radius: 50% 50% 50% 0; transform: rotate(-45deg); background: var(--surface-2); }
  .dot.ok { background: var(--ocre); } .dot.cur { background: #B48CE6; box-shadow: 0 0 0 3px color-mix(in srgb, #B48CE6 30%, transparent); }
  .x { width: 44px; height: 44px; background: none; border: 0; color: var(--text-2); font-size: 20px; cursor: pointer; }
  .dit { display: flex; align-items: flex-end; gap: 10px; }
  .bun { flex: none; image-rendering: auto; }
  .bulle { position: relative; flex: 1; background: var(--surface); border-radius: 18px 18px 18px 4px; padding: 12px 14px; display: flex; flex-direction: column; gap: 8px; font-size: 18px; line-height: 1.4; }
  .row { display: flex; gap: 8px; flex-wrap: wrap; }
  .mini { min-height: 36px; padding: 0 12px; border-radius: 999px; background: var(--surface-2); border: 0; color: var(--text); font: inherit; font-size: 13px; cursor: pointer; }
  .fr { font-size: 14px; }
  /* Le bol : faïence crème, bande brodée rouge et ocre ; les légumes se chevauchent à l'intérieur. */
  .bol { position: relative; height: 128px; margin: 2px 12px 0; }
  .pile { position: absolute; inset: 0 0 12px 0; z-index: 2; pointer-events: none; }
  .v { position: absolute; width: 52px; height: 52px; margin: -26px 0 0 -26px; transform: rotate(var(--r)); animation: drop .28s cubic-bezier(.3, 1.6, .5, 1); }
  .v :global(svg) { width: 100%; height: 100%; display: block; }
  @keyframes drop { from { transform: translateY(-26px) rotate(var(--r)) scale(.7); opacity: 0; } }
  .coque { position: absolute; left: 0; right: 0; bottom: 0; height: 84px; border-radius: 6px 6px 56px 56px / 6px 6px 70px 70px; background: linear-gradient(100deg, #F3E7D2 0%, #E5D3B6 55%, #CDB48F 100%); box-shadow: inset 0 -10px 18px rgba(80, 50, 20, .25), 0 6px 0 #3A2A1E; overflow: hidden; }
  .coque::before { content: ''; position: absolute; left: 0; right: 0; top: 0; height: 12px; background: #fff7e8; opacity: .8; }
  .broderie { position: absolute; left: 0; right: 0; top: 24px; height: 18px; background: repeating-linear-gradient(135deg, #C2402F 0 5px, transparent 5px 10px) 0 0 / 100% 9px no-repeat, repeating-linear-gradient(45deg, #C2402F 0 5px, transparent 5px 10px) 0 9px / 100% 9px no-repeat, repeating-linear-gradient(90deg, #D9A441 0 3px, transparent 3px 10px) 3px 8px / 100% 2px no-repeat; }
  /* Planche de bois : les légumes sont seuls, sans nom (c'est à l'oreille qu'on les reconnaît). */
  .planche { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; padding: 12px; border-radius: 20px; background: repeating-linear-gradient(92deg, #6B4A2F 0 14px, #62432A 14px 15px, #6F4E33 15px 33px, #5E4029 33px 34px); box-shadow: inset 0 0 0 3px #3A2A1E, inset 0 2px 0 3px rgba(255, 220, 170, .18); }
  .ing { display: flex; flex-direction: column; gap: 6px; align-items: stretch; }
  .add { position: relative; display: grid; place-items: center; height: 96px; border-radius: 14px; background: rgba(255, 240, 215, .1); border: 1.5px dashed rgba(255, 230, 190, .35); cursor: pointer; padding: 0; transition: transform .1s, background .15s; }
  .add:active { transform: scale(.94); }
  .add.has { background: rgba(255, 240, 215, .2); border-style: solid; }
  .ill { width: 76px; height: 76px; display: block; filter: drop-shadow(0 2px 0 rgba(0, 0, 0, .25)); }
  .ill :global(svg) { width: 100%; height: 100%; display: block; }
  .badge { position: absolute; top: -6px; right: -6px; min-width: 24px; height: 24px; padding: 0 6px; border-radius: 12px; display: grid; place-items: center; background: #B48CE6; color: #1d1226; font-size: 14px; }
  .pm { height: 36px; border-radius: 10px; background: rgba(40, 24, 12, .55); border: 0; color: #f6eee4; font-size: 20px; cursor: pointer; }
  .pm:disabled { opacity: .5; }
  .grow { flex: 1; }
  .muted { color: var(--text-2); }
  :global(.reduce-motion) .v { animation: none; }
</style>
