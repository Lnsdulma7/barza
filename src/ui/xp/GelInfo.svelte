<script lang="ts">
  // Explication du gel de série, ouverte en touchant un gel (data-gel) n'importe où dans l'app.
  import { t } from '../../i18n'
  import { tParts } from '../../i18n/helpers'
  import { onMount } from 'svelte'
  import { liveQuery } from 'dexie'
  import { loadXpContext } from '../../db/xp-data'
  import { FREEZE_EVERY, FREEZE_MAX } from '../../engine/xp'
  import { GIVRE } from './store'
  import { gelSheet, closeGel } from '../gel.svelte'
  import { BY_ID, canBuy } from '../../engine/boutique'
  import { buy } from '../../db/boutique-data'
  import { shopLive } from '../boutique/store'
  import { feedback } from '../sfx'

  const xp = liveQuery(() => loadXpContext())
  let have = $derived($xp ? $xp.streak.freezes + $xp.streak.boughtLeft : 0)
  const shop = shopLive()
  let check = $derived($shop ? canBuy(BY_ID.get('gel')!, $shop.balance, $shop.owned, $shop.gelReserve, $shop.sale) : undefined)
  let busy = $state(false)
  let done = $state(false)
  let error = $state('')
  async function freeze() {
    if (busy) return
    busy = true
    error = ''
    try {
      await buy('gel')
      done = true
      void feedback('objectif')
    } catch (e) { error = (e as Error).message }
    busy = false
  }
  let btn: HTMLButtonElement | undefined = $state()
  onMount(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && closeGel()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  })
  $effect(() => { if (gelSheet.open) btn?.focus(); else done = false })
</script>

{#if gelSheet.open}
  <div class="scrim" role="presentation" onclick={closeGel}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="gel-title">
    <div class="handle" aria-hidden="true"></div>
    <h1 id="gel-title"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={GIVRE} stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3 7l18 10M21 7L3 17"/></svg>{t('gelInfo.titre')}</h1>
    <p>{#each tParts('gelInfo.protege', { auto: t('gelInfo.toutSeul') }) as p}{#if p.slot}<b>{p.text}</b>{:else}{p.text}{/if}{/each}</p>
    {#if $xp}<p class="stock">{t('gelInfo.reserve')} <b style:color={GIVRE}>{have}</b> {t('gelInfo.gels', { n: have })}</p>{/if}
    <p class="muted s13">{t('gelInfo.offert', { every: FREEZE_EVERY, max: FREEZE_MAX })}</p>
    {#if done}
      <p class="ok" role="status">{t('gelInfo.ajoute')}</p>
    {:else if check?.ok}
      <button class="btn block" bind:this={btn} onclick={freeze} disabled={busy}>{t('gelInfo.prix', { label: have > 0 ? t('gelInfo.ajouter') : t('gelInfo.geler'), price: check.price })}</button>
    {:else if check?.why === 'solde'}
      <button class="btn block cta-off" disabled>{t('gelInfo.prix', { label: t('gelInfo.geler'), price: check.price })}</button>
      <p class="muted s13 center">{t('gelInfo.ilManque', { n: check.price - ($shop?.balance ?? 0) })}</p>
    {:else if check?.why === 'reserve'}
      <button class="btn block cta-off" disabled>{t('gelInfo.dejaReserve')}</button>
      <p class="muted s13 center">{t('gelInfo.dejaAchete')}</p>
    {/if}
    {#if error}<p class="err" role="alert">{error}</p>{/if}
    <button class="btn secondary block" onclick={closeGel}>{t('gelInfo.fermer')}</button>
  </div>
{/if}

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.6); z-index: 40; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 41; max-width: 560px; max-height: 88vh; overflow-y: auto; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; flex: none; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
  p { margin: 0; font-size: 14px; line-height: 1.5; }
  .stock { font-size: 16px; }
  .s13 { font-size: 13px; }
  .center { text-align: center; }
  .ok { color: var(--ocre); font-weight: 700; text-align: center; }
  .err { color: var(--accent); font-size: 13px; text-align: center; }
  .btn.block { text-align: center; text-decoration: none; box-sizing: border-box; flex: none; }
  /* Bouton inactif mais lisible : il reste le CTA de la feuille. */
  .btn.cta-off { background: color-mix(in srgb, var(--accent-btn) 30%, var(--surface)); color: var(--text); }
</style>
