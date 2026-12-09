<script lang="ts">
  // S5 · Récompense (maquettes S5-etape et S5-palier, lot 9) : nouvelle étape du voyage ou nouveau palier.
  // Une fête par récompense, jamais de compte à rebours ni de reproche (section 7).
  import { onMount } from 'svelte'
  import Cigogne from '../Cigogne.svelte'
  import Confetti from './Confetti.svelte'
  import { acknowledgeReward, ALLIES, STAGES, type JourneyContext, type Reward } from '../../db/journey-data'
  import { palierLabel } from '../../engine/rank'
  import { feedback } from '../sfx'
  import { go } from '../router.svelte'
  import { allySprite, iconUrl, speakAlly } from './assets'
  import { fmt } from './store'

  let { reward, ctx }: { reward: Reward; ctx: JourneyContext } = $props()
  let busy = $state(false)
  let btn = $state<HTMLButtonElement>()

  onMount(() => {
    // Son et vibration selon les réglages (v0.11.1).
    feedback(reward.kind === 'etape' ? 'etape' : 'victoire')
    btn?.focus()
  })

  async function done(thenStage?: string) {
    if (busy) return
    busy = true
    await acknowledgeReward(reward)
    if (thenStage) go('accueil', `etape/${thenStage}`)
  }

  let nicuLine = $derived(reward.kind === 'etape' ? `Am ajuns la ${reward.stage.name}! Coborâți, vă rog.` : '')
  let nicuFr = $derived(reward.kind === 'etape' ? `On est arrivés à ${reward.stage.name} ! Descendez, s’il vous plaît.` : '')
  let lvl = $derived(reward.kind === 'palier' ? reward.palier.cando?.level ?? 'B1' : 'B1')
</script>

<div class="s5" role="dialog" aria-modal="true" aria-labelledby="s5-title">
  <Confetti />
  {#if reward.kind === 'etape'}
    {@const s = reward.stage}
    <div class="top">
      <span class="label ocre">Nouvelle étape</span>
      <h1 id="s5-title">{s.name}</h1>
      <span class="muted s14">Étape {reward.index + 1} sur {STAGES.length} · {fmt(s.xp)} XP</span>
    </div>
    <div class="duo">
      <Cigogne humeur="fiere" taille={140} accessoire={s.accessory ?? undefined} />
      <img class="ally" src={allySprite('nicu', 'content')} alt="Nea Nicu, content" width="92" height="98" />
    </div>
    <button class="say" onclick={() => speakAlly('nicu', nicuLine)} aria-label="Écouter Nea Nicu">
      <span class="who">Nea Nicu, chauffeur de rutieră</span>
      <span lang="ro" class="ro">{nicuLine}</span>
      <span class="muted s13">{nicuFr}</span>
    </button>
    {#if s.accessory || s.allies.length}
      <div class="card gains">
        {#if s.accessory}
          <span class="g"><img src={iconUrl('sac')} alt="" width="22" height="22" /><span><b>Sac de voyage</b> <span class="muted">· nouvel accessoire pour la cigogne</span></span></span>
        {/if}
        {#each s.allies as a (a)}
          <span class="g"><img src={iconUrl('carnet')} alt="" width="22" height="22" /><span><b>{ALLIES.get(a)?.name}</b> <span class="muted">· rejoint ton carnet de famille</span></span></span>
        {/each}
      </div>
    {/if}
    <div class="grow"></div>
    <button bind:this={btn} class="btn block" disabled={busy} onclick={() => done(s.id)}>Découvrir {s.name}</button>
    <button class="later" disabled={busy} onclick={() => done()}>Plus tard</button>
  {:else}
    {@const p = reward.palier}
    {@const c = ctx.counts[lvl]}
    <div class="top">
      <span class="label ocre">Nouveau palier</span>
      <h1 id="s5-title">{palierLabel(p)}</h1>
      {#if p.cando}
        <span class="muted s14 why">Tu as validé {c.done} des {c.total} « je peux » de {lvl} et gagné plus de {fmt(p.xp)} XP.</span>
      {/if}
    </div>
    <div class="duo"><Cigogne humeur="fiere" taille={170} /></div>
    {#if ctx.next}
      {@const n = ctx.next}
      <div class="card next">
        <span class="label">Prochain palier · {palierLabel(n.palier)}</span>
        {#if n.canDo}
          <span class="s14">{n.canDo.needed} « je peux » de {n.canDo.level} <span class="muted">({n.canDo.done} aujourd’hui)</span></span>
          <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, (n.canDo.done / n.canDo.needed) * 100)}%"></span></span>
        {/if}
        <span class="s14">{fmt(n.xp.needed)} XP <span class="muted">({fmt(n.xp.have)} aujourd’hui)</span></span>
        <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, (n.xp.have / n.xp.needed) * 100)}%"></span></span>
      </div>
    {/if}
    <div class="grow"></div>
    <button bind:this={btn} class="btn block" disabled={busy} onclick={() => done()}>Continuer</button>
  {/if}
</div>

<style>
  .s5 {
    position: fixed; inset: 0; z-index: 50; background: var(--bg); overflow-y: auto;
    display: flex; flex-direction: column; gap: 12px; align-items: stretch;
    padding: calc(56px + env(safe-area-inset-top)) max(20px, calc(50% - 260px)) calc(20px + env(safe-area-inset-bottom));
    animation: up .35s ease-out;
  }
  :global(html.reduce-motion) .s5 { animation: none; }
  @keyframes up { from { transform: translateY(16px); opacity: 0; } }
  .top { position: relative; display: flex; flex-direction: column; align-items: center; gap: 10px; text-align: center; }
  .top h1 { margin: 0; font-size: 34px; font-weight: 700; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .ocre { color: var(--ocre); }
  .s14 { font-size: 14px; }
  .s13 { font-size: 13px; }
  .why { max-width: 300px; line-height: 1.45; }
  .duo { position: relative; display: flex; justify-content: center; align-items: flex-end; gap: 4px; margin-top: 8px; }
  .ally { image-rendering: pixelated; }
  .say { position: relative; text-align: left; background: var(--surface-2); border: 0; border-radius: 10px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px; color: var(--text); cursor: pointer; font: inherit; }
  .who { font-size: 12px; color: var(--ocre); font-weight: 600; }
  .ro { font-size: 16px; font-weight: 700; }
  .gains { position: relative; display: flex; flex-direction: column; gap: 6px; padding: 10px 14px; font-size: 14px; }
  .g { display: flex; align-items: center; gap: 8px; }
  .g img { image-rendering: pixelated; flex: none; }
  .next { position: relative; display: flex; flex-direction: column; gap: 8px; padding: 12px 14px; }
  .bar { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
  .grow { flex: 1; min-height: 8px; }
  .later { min-height: 44px; background: none; border: 0; color: var(--text-2); font-size: 14px; cursor: pointer; }
</style>
