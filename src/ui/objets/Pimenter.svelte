<script lang="ts">
  // N2 · Pimenter l'exercice (v0.16.3) : sablier et objets piment, à choisir avant la 1re réponse.
  // Chaque objet allumé est retiré du sac ; les bonus s'additionnent (plafond +100 %).
  import { t } from '../../i18n'
  import { BOOT_TARGET_LANG } from '../../engine/langs'
  import { objetIcon } from '../coeurs/store'
  import { look } from '../skins/store'
  import { count, OBJETS } from '../../engine/objets'
  import { boostPct, clashes, PIMENT_IDS, PIMENT_PCT, PIMENT_PLACES, type PimentId, type PimentPlace } from '../../engine/piment'
  import { canSpeak } from '../speech'
  import { inventoryLive, type ObjetsSession } from './session.svelte'

  let { obj, place, onclose }: { obj: ObjetsSession; place: PimentPlace; onclose: (lit: PimentId[]) => void } = $props()

  let inv = $derived($inventoryLive)
  let list = $derived(PIMENT_IDS.filter((p) => PIMENT_PLACES[p].includes(place) && (p !== 'clochette' || canSpeak())))
  let on = $state<PimentId[]>([])
  let busy = $state(false)
  let pct = $derived(boostPct(on))
  const nom = (p: PimentId) => ({ sablier: t('pimenter.nomSablier'), ardei: t(BOOT_TARGET_LANG === 'en' ? 'pimenter.nomMoutarde' : BOOT_TARGET_LANG === 'es' ? 'pimenter.nomPimenton' : BOOT_TARGET_LANG === 'de' ? 'pimenter.nomRaifort' : BOOT_TARGET_LANG === 'it' ? 'pimenter.nomHuile' : BOOT_TARGET_LANG === 'ru' ? 'pimenter.nomSbiten' : BOOT_TARGET_LANG === 'pl' ? 'pimenter.nomCwikla' : BOOT_TARGET_LANG === 'uk' ? 'pimenter.nomAil' : BOOT_TARGET_LANG === 'sw' ? 'pimenter.nomAchari' : BOOT_TARGET_LANG === 'ja' ? 'pimenter.nomYuzukosho' : BOOT_TARGET_LANG === 'zh' ? 'pimenter.nomLajiaoyou' : BOOT_TARGET_LANG === 'ko' ? 'pimenter.nomGochujang' : BOOT_TARGET_LANG === 'el' ? 'pimenter.nomTyrokafteri' : 'pimenter.nomArdei'), clochette: t('pimenter.nomClochette'), aiguille: t('pimenter.nomAiguille'), miroir: t('pimenter.nomMiroir') })[p]

  function toggle(p: PimentId) {
    if (on.includes(p)) on = on.filter((x) => x !== p)
    else on = [...on.filter((x) => !clashes(x, p)), p]
  }

  async function go() {
    if (!on.length || busy) return
    busy = true
    const lit = await obj.spice(on)
    busy = false
    onclose(lit)
  }
</script>

<div class="veil" role="presentation" onclick={() => onclose([])}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="pim-t">
  <div class="head"><img src={objetIcon('ardei')} alt="" width="30" height="30" /><div><b id="pim-t">{t('pimenter.titre')}</b><span class="muted s13">{t('pimenter.sous')}</span></div></div>
  {#each list as p (p)}
    {@const n = count(inv, p)}
    <div class="row" class:off={n === 0}>
      <span class="ico"><img src={$look(p)} alt="" width="28" height="28" /></span>
      <span class="txt"><b>{OBJETS[p].nom} <span class="ocre">×{n}</span> <span class="pct">+{PIMENT_PCT[p]} %</span></b><span class="muted s13">{OBJETS[p].effetCourt}</span></span>
      {#if n > 0}
        <button class="sw" class:on={on.includes(p)} role="switch" aria-checked={on.includes(p)} aria-label={OBJETS[p].nom} onclick={() => toggle(p)}><span></span></button>
      {:else}
        <span class="muted s12">{t('pimenter.aucun')}</span>
      {/if}
    </div>
  {/each}
  <div class="tot"><span class="muted">{t('pimenter.plafond')}</span><b class="pct big">{t('pimenter.bonusXp', { pct })}</b></div>
  <button class="btn primary block" disabled={!on.length || busy} onclick={go}>{on.length ? t('pimenter.go', { noms: on.map(nom).join(' + ') }) : t('pimenter.choisis')}</button>
  <button class="link" onclick={() => onclose([])}>{t('pimenter.pas')}</button>
</div>

<style>
  .veil { position: fixed; inset: 0; background: rgba(10, 7, 5, .72); z-index: 40; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 41; max-width: 520px; margin: 0 auto; max-height: 88vh; overflow-y: auto; background: var(--surface); border-top: 2px solid #ef6a5c; border-radius: 18px 18px 0 0; padding: 18px 20px calc(18px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; }
  .head { display: flex; align-items: center; gap: 10px; margin-bottom: 6px; }
  .head div { display: flex; flex-direction: column; }
  .head b { font-family: var(--font-title); font-size: 22px; }
  img { image-rendering: pixelated; flex: none; }
  .row { display: flex; gap: 12px; align-items: center; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .row.off { opacity: .45; }
  .ico { width: 44px; height: 44px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0; }
  .txt b { font-size: 15px; }
  .ocre { color: var(--ocre); }
  .pct { color: #ef6a5c; font-size: 13px; }
  .pct.big { font-size: 18px; }
  .s13 { font-size: 13px; line-height: 1.35; }
  .s12 { font-size: 12px; }
  .muted { color: var(--text-2); }
  .sw { width: 46px; height: 28px; flex: none; border-radius: 999px; background: var(--line); border: none; position: relative; padding: 0; cursor: pointer; }
  .sw span { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: var(--text); transition: left .15s; }
  .sw.on { background: #ef6a5c; }
  .sw.on span { left: 21px; }
  .tot { display: flex; justify-content: space-between; align-items: center; padding: 12px 0 10px; font-size: 14px; }
  .link { min-height: 44px; background: none; border: none; color: var(--text-2); font-size: 15px; margin-top: 4px; cursor: pointer; }
  @media (prefers-reduced-motion: reduce) { .sw span { transition: none; } }
</style>
