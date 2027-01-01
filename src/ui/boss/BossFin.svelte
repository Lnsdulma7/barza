<script lang="ts">
  import Cible from '../Cible.svelte'
  import { getTargetLang, quoted } from '../../engine/langs'
  // B2 · Boss vaincu (butin) et B3 · boss raté (À retenir), lot 15. La cigogne est triste seulement ici (boss raté).
  import { t } from '../../i18n'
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
        <img class="px" src={bossSprite(boss.id, 'vaincu')} alt={t('bossFin.vaincuAlt', { nom: boss.name })} width="110" height="118" />
        <Cigogne humeur="fiere" taille={96} />
      {:else}
        <Cigogne humeur="triste" taille={96} />
        <img class="px" src={bossSprite(boss.id, 'moqueur')} alt={t('bossFin.moqueurAlt', { nom: boss.name })} width="110" height="118" />
      {/if}
    </div>
    <span class="kicker">{won ? t('bossFin.kickerVaincu', { etape: boss.stageName }) : t('bossFin.kicker', { etape: boss.stageName })}</span>
    <h1>{won ? t('bossFin.sIncline', { nom: boss.name }) : t('bossFin.gagne', { nom: boss.name })}</h1>
    {#if won}<span lang={getTargetLang()} class="muted s15"><Cible text={boss.win.ro} cadre={quoted} /></span>{/if}
    <span class="muted s14">{sub}</span>
  </div>

  {@render children?.()}

  {#if won}
    <div class="card loot">
      <span class="label">{t('bossFin.butin')}</span>
      {#if !loot}
        <span class="muted s13">…</span>
      {:else if loot.chest}
        <div class="li"><img class="px" src={objetIcon('coffre')} alt="" width="36" height="36" /><span class="t"><b>{t('bossFin.coffre', { etape: boss.stageName })}</b><span class="muted s13">{t('bossFin.premiereVictoire', { nom: boss.name })}</span></span></div>
        <div class="li"><span class="leu"><Leu size={30} /></span><span class="t"><b>{t('bossFin.leiBonus', { lei: loot.lei })}</b><span class="muted s13">{t('bossFin.bonusBoss')}</span></span></div>
      {:else if loot.objet}
        <div class="li"><img class="px" src={objetIcon(loot.objet)} alt="" width="36" height="36" /><span class="t"><b>{OBJETS[loot.objet].nom}</b><span class="muted s13">{t('bossFin.lache', { nom: boss.name })}</span></span></div>
      {:else}
        <span class="muted s13">{t('bossFin.pasObjet')}</span>
      {/if}
    </div>
    {#if ups}{#await ups then list}<TropheeGagne ups={list} />{/await}{/if}
  {:else}
    <div class="card ret">
      <span class="label">{t('bossFin.aRetenir')}</span>
      {#each retenir as r, k (k)}
        <span><b lang={getTargetLang()}><Cible text={r.ro} part="texte" /></b> <span class="muted">· {r.note}</span></span>
      {/each}
      <span class="muted s12">{t('bossFin.repartent')}</span>
    </div>
  {/if}

  <div class="grow"></div>
  {#if won && loot?.chest}
    <a class="btn block big braise" data-fx="recompense" href="#/profil/coffre/{encodeURIComponent(loot.chestKey ?? '')}">{t('bossFin.ouvrirCoffre')}</a>
    <button class="later" onclick={onclose}>{t('bossFin.plusTard')}</button>
  {:else if won}
    <button class="btn block big" onclick={onclose}>{t('bossFin.continuer')}</button>
    <button class="later" onclick={onretry}>{t('bossFin.rejouer')}</button>
  {:else}
    <button class="btn block big" onclick={onretry}>{t('bossFin.retenter')}</button>
    <button class="later" onclick={onlesson}>{t('bossFin.revoir')}</button>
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
