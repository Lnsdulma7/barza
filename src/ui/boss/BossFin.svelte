<script lang="ts">
  // B2 · Boss vaincu (butin) et B3 · boss raté (À retenir), lot 15. La cigogne est triste seulement ici (boss raté).
  import { onMount } from 'svelte'
  import Cigogne from '../Cigogne.svelte'
  import { objetIcon } from '../coeurs/store'
  import { bossSprite } from '../voyage/assets'
  import { winBoss } from '../../db/objets-data'
  import { OBJETS, type BossReward } from '../../engine/objets'
  import type { GramBoss } from '../../engine/boss'
  import { feedback } from '../sfx'
  import Leu from '../lei/Leu.svelte'
  import type { Retenir as Retenu } from '../minijeu/assets'
  import { lossTrophee, winTrophee, type TropheeUp } from '../../db/trophees-data'
  import TropheeGagne from '../trophees/TropheeGagne.svelte'

  let { boss, won, sub, retenir, faults = 1, onretry, onlesson, onclose, children }: {
    boss: Pick<GramBoss, 'id' | 'name' | 'stageName' | 'win'>
    won: boolean
    sub: string
    retenir: Retenu[]
    /** Erreurs du combat (0 = victoire sans faute, pour l'or des trophées). */
    faults?: number
    onretry: () => void
    onlesson: () => void
    onclose: () => void
    children?: import('svelte').Snippet
  } = $props()

  let loot = $state<(BossReward & { chestKey?: string }) | undefined>()
  let ups = $state<Promise<TropheeUp[]>>()
  onMount(async () => {
    if (won) {
      loot = await winBoss(boss.id)
      ups = winTrophee(boss.id, faults === 0)
      feedback('victoire')
    } else {
      void lossTrophee(boss.id)
      feedback('echec')
    }
  })
</script>

<section class="fin">
  <div class="top">
    <div class="duo">
      {#if won}
        <img class="px" src={bossSprite(boss.id, 'vaincu')} alt="{boss.name}, vaincu" width="110" height="118" />
        <Cigogne humeur="fiere" taille={96} />
      {:else}
        <Cigogne humeur="triste" taille={96} />
        <img class="px" src={bossSprite(boss.id, 'moqueur')} alt="{boss.name}, moqueur" width="110" height="118" />
      {/if}
    </div>
    <span class="kicker">{won ? `Boss vaincu · ${boss.stageName}` : `Boss · ${boss.stageName}`}</span>
    <h1>{won ? `${boss.name} s’incline !` : `${boss.name} gagne cette manche`}</h1>
    {#if won}<span lang="ro" class="muted s15">„{boss.win.ro}”</span>{/if}
    <span class="muted s14">{sub}</span>
  </div>

  {@render children?.()}

  {#if won}
    <div class="card loot">
      <span class="label">Butin</span>
      {#if !loot}
        <span class="muted s13">…</span>
      {:else if loot.chest}
        <div class="li"><img class="px" src={objetIcon('coffre')} alt="" width="36" height="36" /><span class="t"><b>Coffre de {boss.stageName}</b><span class="muted s13">Première victoire contre {boss.name}</span></span></div>
        <div class="li"><span class="leu"><Leu size={30} /></span><span class="t"><b>+{loot.lei} lei</b><span class="muted s13">Bonus de boss, une fois</span></span></div>
      {:else if loot.objet}
        <div class="li"><img class="px" src={objetIcon(loot.objet)} alt="" width="36" height="36" /><span class="t"><b>{OBJETS[loot.objet].nom}</b><span class="muted s13">{boss.name} l’a lâché. Rangé dans ton sac.</span></span></div>
      {:else}
        <span class="muted s13">Pas d’objet cette fois (1 chance sur 3, une fois par jour). La victoire compte quand même pour ta note et ton XP.</span>
      {/if}
    </div>
    {#if ups}{#await ups then list}<TropheeGagne ups={list} />{/await}{/if}
  {:else}
    <div class="card ret">
      <span class="label">À retenir</span>
      {#each retenir as r, k (k)}
        <span><b lang="ro">{r.ro}</b> <span class="muted">· {r.note}</span></span>
      {/each}
      <span class="muted s12">Tes erreurs repartent dans les révisions. Retente quand tu veux, avec au moins 1 cœur.</span>
    </div>
  {/if}

  <div class="grow"></div>
  {#if won && loot?.chest}
    <a class="btn block big braise" data-fx="recompense" href="#/profil/coffre/{encodeURIComponent(loot.chestKey ?? '')}">Ouvrir le coffre</a>
    <button class="later" onclick={onclose}>Plus tard (il t’attend dans le sac)</button>
  {:else if won}
    <button class="btn block big" onclick={onclose}>Continuer</button>
    <button class="later" onclick={onretry}>Rejouer</button>
  {:else}
    <button class="btn block big" onclick={onretry}>Retenter</button>
    <button class="later" onclick={onlesson}>Revoir les leçons</button>
  {/if}
</section>

<style>
  .fin { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .top { display: flex; flex-direction: column; align-items: center; gap: 8px; text-align: center; padding-top: 16px; }
  .duo { display: flex; align-items: flex-end; gap: 8px; }
  h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .kicker { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .label { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .loot, .ret { display: flex; flex-direction: column; gap: 10px; padding: 12px 14px; font-size: 14px; }
  .ret { gap: 6px; }
  .li { display: flex; gap: 10px; align-items: center; }
  .leu { width: 36px; display: grid; place-items: center; }
  .t { display: flex; flex-direction: column; }
  .grow { flex: 1; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; display: grid; place-items: center; text-decoration: none; }
  .later { min-height: 48px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .px { image-rendering: pixelated; }
  .muted { color: var(--text-2); } .s15 { font-size: 15px; } .s14 { font-size: 14px; } .s13 { font-size: 13px; } .s12 { font-size: 12px; }
</style>
