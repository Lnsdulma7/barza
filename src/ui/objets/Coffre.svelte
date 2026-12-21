<script lang="ts">
  // Coffre à ouvrir depuis le sac ou la page d'un boss. v0.29 : coffre animé (ChestStage), coffre de boss « Fer du Zmeu »
  // (rare garanti), coffre du jour avec son fil d'Ariane. Sons : « Miroitement » fermé, « Trésor » à l'ouverture,
  // « Trésor du dragon » pour un boss (choix de Léo, 2026-12-11 et 2026-12-16), avec vibration.
  import { t } from '../../i18n'
  import { openChest } from '../../db/objets-data'
  import { chestLabel, chestOrigin, chestLook, semainePos, type ChestContent } from '../../engine/objets'
  import ChestStage from '../celebration/ChestStage.svelte'
  import LootList from '../celebration/LootList.svelte'
  import Trail from '../celebration/Trail.svelte'
  import SkinsLoot from '../skins/SkinsLoot.svelte'
  import { parseFeteChest } from '../../engine/skins'
  import { go } from '../router.svelte'
  import { inventoryLive } from './session.svelte'

  let { chestKey }: { chestKey: string } = $props()
  let inv = $derived($inventoryLive)
  let ref = $derived(inv.coffres.find((c) => c.key === chestKey))
  let content = $state<ChestContent | undefined>()
  let done = $state(false)
  // Une fois ouvert, le coffre quitte le sac : on garde la page (et son animation) jusqu'au bout.
  let started = $state(false)
  let label = $state(t('coffre.parDefaut'))
  let stage = $state<{ ouvrirCoffre: () => void } | undefined>()
  const look = $derived(chestLook(chestKey))
  // Jours de mémoire : coffre sans confettis (v0.37).
  const sobre = $derived(['ziua-victoriei', 'blajini'].includes(parseFeteChest(chestKey)?.fete ?? ''))
  const pos = $derived(look === 'jour' ? (ref?.daily ?? 1) + 1 : look === 'serie' ? 7 : 0)

  function ouvrir() {
    started = true
    label = ref ? chestLabel(ref) : t('coffre.parDefaut')
    return openChest(chestKey).then((c) => (content = c))
  }
</script>

{#if ref || content || started}
  <section class="coffre">
    {#if !done}
      <div class="close"><button class="icon" aria-label={t('coffre.fermer')} onclick={() => history.back()}><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></div>
    {/if}
    <div class="head">
      <span class="kicker">{ref ? chestLabel(ref) : label}</span>
      <h1>{done ? t('coffre.titreOuvert') : look === 'boss' ? t('coffre.titreBoss') : look === 'fete' ? t('coffre.titreFete') : t('coffre.titre')}</h1>
      <span class="muted s14">{ref ? chestOrigin(ref) : ''}</span>
    </div>
    <ChestStage bind:this={stage} {look} {ouvrir} {sobre} onopened={() => (done = true)} />
    {#if done && content?.skins?.length}
      <SkinsLoot ids={content.skins} />
      <LootList {content} />
    {:else if content}
      <LootList {content} />
      {#if pos >= 2}<Trail {pos} ouvert />{/if}
    {/if}
    <div class="grow"></div>
    {#if done}
      <button class="btn block big braise" data-fx="recompense" onclick={() => go('profil', 'coeurs')}>{t('coffre.super')}</button>
    {:else}
      {#if !started}<button class="btn block big braise ouvrir" data-fx="recompense" onclick={() => stage?.ouvrirCoffre()}>{t('coffre.ouvrir')}</button>{/if}
      <button class="later" onclick={() => go('profil', 'coeurs')}>{t('coffre.plusTard')}</button>
    {/if}
  </section>
{:else}
  <section class="coffre">
    <div class="head"><h1>{t('coffre.dejaOuvert')}</h1><span class="muted s14">{t('coffre.dejaOuvertSub')}</span></div>
    <div class="grow"></div>
    <button class="btn block big" onclick={() => go('profil', 'coeurs')}>{t('coffre.voirSac')}</button>
  </section>
{/if}

<style>
  .coffre { display: flex; flex-direction: column; gap: 12px; min-height: calc(100dvh - 32px - env(safe-area-inset-top)); }
  .close { display: flex; justify-content: flex-end; }
  .icon { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; cursor: pointer; }
  .head { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; padding-top: 8px; }
  h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .kicker { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .grow { flex: 1; }
  .center { text-align: center; margin: 0; }
  .big { min-height: 60px; font-family: var(--font-title); font-size: 19px; font-weight: 700; }
  /* Ouvrir le coffre : ocre, couleur des récompenses ; texte brun (5,8:1). */
  .ouvrir { background: #e09a35; color: #2b1d12; }
  .later { min-height: 48px; background: none; border: 0; color: var(--text-2); font: inherit; font-size: 15px; cursor: pointer; }
  .muted { color: var(--text-2); } .s14 { font-size: 14px; } .s13 { font-size: 13px; }
</style>
