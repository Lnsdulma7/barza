<script lang="ts">
  // K2 · Rétention et K3 · Mots par état (maquettes du lot 13) : explications ouvertes en touchant
  // les cases de Ma progression (et la case « rétention » du Profil).
  import { onMount } from 'svelte'
  import { pct, type StateCounts } from '../../engine/progress'
  import { t } from '../../i18n'
  import { openSeenWords } from '../cards-filter.svelte'

  type Props =
    | { kind: 'retention'; value: number | undefined; reviewed: number; recalled: number; periodLabel: string; onclose: () => void }
    | { kind: 'etats'; states: StateCounts & { suspendues: number }; onclose: () => void }
  let props: Props = $props()

  let btn: HTMLButtonElement | undefined = $state()
  onMount(() => {
    btn?.focus()
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && props.onclose()
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  })
  const total = (s: StateCounts) => s.nouvelles + s.enCours + s.maitrisees
</script>

<div class="scrim" role="presentation" onclick={props.onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="info-title">
  <div class="handle" aria-hidden="true"></div>
  {#if props.kind === 'retention'}
    <h1 id="info-title">{t('infoSheet.retention')}</h1>
    <div class="big-row">
      <span class="big">{pct(props.value)}</span>
      <span class="muted s13">{t('infoSheet.retentionResume', { periode: props.periodLabel, detail: props.reviewed
        ? `${t('infoSheet.arrivees', { n: props.reviewed })}, ${t('infoSheet.retrouvees', { n: props.recalled })}`
        : t('infoSheet.retentionVide') })}</span>
    </div>
    <p><b>{t('infoSheet.cestQuoiTitre')}</b> {t('infoSheet.cestQuoi')}</p>
    <p><b>{t('infoSheet.aQuoiTitre')}</b> {t('infoSheet.aQuoiAvant')}<b>{t('infoSheet.aQuoiPct')}</b>{t('infoSheet.aQuoiApres')}</p>
    <div class="scale">
      <span><b class="ok">{t('infoSheet.echelleBien')}</b>{t('infoSheet.echelleBienTexte')}</span>
      <span><b class="ocre">{t('infoSheet.echelleBas')}</b>{t('infoSheet.echelleBasTexte')}</span>
      <span><b class="givre">{t('infoSheet.echelleHaut')}</b>{t('infoSheet.echelleHautTexte')}</span>
    </div>
    <p class="muted s12">{t('infoSheet.peuDeCartes')}</p>
  {:else}
    <h1 id="info-title">{t('infoSheet.etatsTitre')}</h1>
    <p>{t('infoSheet.etatsIntro', { mots: t('infoSheet.mots', { n: total(props.states) }) })}</p>
    <div class="rows">
      <div class="r"><i class="sw s-new"></i><span class="r-t"><span class="r-h"><b>{t('infoSheet.pasVus')}</b><b>{props.states.nouvelles}</b></span>
        <span class="muted s13">{t('infoSheet.pasVusTexte')}</span></span></div>
      <div class="r"><i class="sw s-mid"></i><span class="r-t"><span class="r-h"><b>{t('infoSheet.enCours')}</b><b>{props.states.enCours}</b></span>
        <span class="muted s13">{t('infoSheet.enCoursTexte')}</span></span></div>
      <div class="r"><i class="sw s-done"></i><span class="r-t"><span class="r-h"><b>{t('infoSheet.maitrises')}</b><b>{props.states.maitrisees}</b></span>
        <span class="muted s13">{t('infoSheet.maitrisesTexte')}</span></span></div>
    </div>
    <p class="muted s13">{props.states.suspendues ? t('infoSheet.suspendus', { n: props.states.suspendues }) : t('infoSheet.suspendusAucun')}{t('infoSheet.redevient')}</p>
    <a class="link" href="#/reviser/cartes" onclick={openSeenWords}>{t('infoSheet.voirMots')}
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></a>
  {/if}
  <button class="btn secondary block" bind:this={btn} onclick={props.onclose}>{t('infoSheet.compris')}</button>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.6); z-index: 30; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; max-height: 88vh; overflow-y: auto; margin: 0 auto; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 20px calc(24px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 12px; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; flex: none; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  p { margin: 0; font-size: 14px; line-height: 1.5; }
  .big-row { display: flex; align-items: baseline; gap: 10px; }
  .big { font-family: var(--font-title); font-size: 34px; font-weight: 700; color: var(--ocre); flex: none; }
  .scale { background: var(--bg); border: 0; border-radius: var(--radius-s); padding: 10px 12px; display: flex; flex-direction: column; gap: 6px; font-size: 13px; line-height: 1.4; }
  .ok { color: var(--juste); }
  .ocre { color: var(--ocre); }
  .givre { color: #8fcbea; }
  .rows { display: flex; flex-direction: column; }
  .r { display: flex; gap: 12px; padding: 10px 0; border-bottom: 1px solid var(--line); }
  .r-t { flex: 1; display: flex; flex-direction: column; gap: 3px; }
  .r-h { display: flex; justify-content: space-between; font-size: 15px; }
  .sw { width: 14px; height: 14px; margin-top: 3px; border-radius: 4px; flex: none; }
  .s-new { background: var(--surface-2); border: 1px solid var(--text-2); box-sizing: border-box; }
  .s-mid { background: var(--ocre); }
  .s-done { background: #3f8d57; }
  .link { display: flex; justify-content: space-between; align-items: center; background: var(--bg); border: 0; border-radius: var(--radius-s); padding: 12px 14px; color: var(--text); font-weight: 600; font-size: 14px; text-decoration: none; }
  .s12 { font-size: 12px; }
  .s13 { font-size: 13px; line-height: 1.45; }
</style>
