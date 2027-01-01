<script lang="ts">
  import Cible from '../Cible.svelte'
  import { BOOT_TARGET_LANG, gloss } from '../../engine/langs'
  import { t } from '../../i18n'
  // S5 · Récompense (maquettes S5-etape et S5-palier, lot 9) : nouvelle étape du voyage ou nouveau palier.
  // Une fête par récompense, jamais de compte à rebours ni de reproche (section 7).
  import { onMount } from 'svelte'
  import Cigogne from '../Cigogne.svelte'
  import Confetti from './Confetti.svelte'
  import { acknowledgeReward, ALLIES, STAGES, type JourneyContext, type Reward } from '../../db/journey-data'
  import { syncChests } from '../../db/objets-data'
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
    await syncChests()
    if (thenStage) go('accueil', `etape/${thenStage}`)
  }

  // Monde roumain : Nea Nicu accueille chaque étape ; monde anglais : l'allié de l'étape, avec sa salutation.
  const nicu = ALLIES.has('nicu')
  let host = $derived(nicu || reward.kind !== 'etape' ? 'nicu' : reward.stage.greeting.ally)
  let nicuLine = $derived(reward.kind !== 'etape' ? '' : nicu ? t('recompense.nicuRo', { ville: reward.stage.name }) : reward.stage.greeting.ro)
  let nicuFr = $derived(reward.kind !== 'etape' ? '' : nicu ? t('recompense.nicuFr', { ville: reward.stage.name }) : gloss(reward.stage.greeting))
  let hostName = $derived(nicu ? t('recompense.nicuQui') : (ALLIES.get(host)?.name ?? ''))
  let lvl = $derived(reward.kind === 'palier' ? reward.palier.cando?.level ?? 'B1' : 'B1')
</script>

<div class="s5" role="dialog" aria-modal="true" aria-labelledby="s5-title">
  <Confetti />
  {#if reward.kind === 'etape'}
    {@const s = reward.stage}
    <div class="top">
      <span class="label ocre">{t('recompense.nouvelleEtape')}</span>
      <h1 id="s5-title">{s.name}</h1>
      <span class="muted s14">{t('recompense.etapeSur', { n: reward.index + 1, total: STAGES.length, xp: fmt(s.xp) })}</span>
    </div>
    <div class="duo">
      <Cigogne humeur="fiere" taille={140} accessoire={s.accessory ?? undefined} />
      <img class="ally" src={allySprite(host, 'content')} alt={hostName} width="92" height="98" />
    </div>
    <button class="say" onclick={() => speakAlly(host, nicuLine)} aria-label={hostName}>
      <span class="who">{hostName}</span>
      <span lang={BOOT_TARGET_LANG} class="ro"><Cible text={nicuLine} /></span>
      <span class="muted s13">{nicuFr}</span>
    </button>
    {#if s.accessory || s.allies.length}
      <div class="card gains">
        {#if s.accessory}
          <span class="g"><img src={iconUrl('sac')} alt="" width="22" height="22" /><span><b>{t('recompense.sac')}</b> <span class="muted">{t('recompense.sacNote')}</span></span></span>
        {/if}
        {#each s.allies as a (a)}
          <span class="g"><img src={iconUrl('carnet')} alt="" width="22" height="22" /><span><b>{ALLIES.get(a)?.name}</b> <span class="muted">{t('recompense.rejoint')}</span></span></span>
        {/each}
      </div>
    {/if}
    <div class="grow"></div>
    <button bind:this={btn} class="btn block" disabled={busy} onclick={() => done(s.id)}>{t('recompense.decouvrir', { ville: s.name })}</button>
    <button class="later" disabled={busy} onclick={() => done()}>{t('recompense.plusTard')}</button>
  {:else}
    {@const p = reward.palier}
    {@const c = ctx.counts[lvl]}
    <div class="top">
      <span class="label ocre">{t('recompense.nouveauPalier')}</span>
      <h1 id="s5-title">{palierLabel(p)}</h1>
      {#if p.cando}
        <span class="muted s14 why">{t('recompense.validees', { done: c.done, total: c.total, niveau: lvl, xp: fmt(p.xp) })}</span>
      {/if}
    </div>
    <div class="duo"><Cigogne humeur="fiere" taille={170} /></div>
    {#if ctx.next}
      {@const n = ctx.next}
      <div class="card next">
        <span class="label">{t('recompense.prochain', { palier: palierLabel(n.palier) })}</span>
        {#if n.canDo}
          <span class="s14">{t('recompense.jePeux', { needed: n.canDo.needed, niveau: n.canDo.level })} <span class="muted">{t('recompense.aujourdhui', { n: n.canDo.done })}</span></span>
          <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, (n.canDo.done / n.canDo.needed) * 100)}%"></span></span>
        {/if}
        <span class="s14">{t('recompense.xp', { n: fmt(n.xp.needed) })} <span class="muted">{t('recompense.aujourdhui', { n: fmt(n.xp.have) })}</span></span>
        <span class="bar" aria-hidden="true"><span style:width="{Math.min(100, (n.xp.have / n.xp.needed) * 100)}%"></span></span>
      </div>
    {/if}
    <div class="grow"></div>
    <button bind:this={btn} class="btn block" disabled={busy} onclick={() => done()}>{t('recompense.continuer')}</button>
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
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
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
