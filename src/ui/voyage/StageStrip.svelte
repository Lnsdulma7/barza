<script lang="ts">
  import { t } from '../../i18n'
  // A0 · bandeau de l'étape du voyage (maquette A0-voyage, lot 9) : ouvre la carte (A1).
  import { fmt, journeyLive } from './store'
  // `tile` : tuile en pointillés à côté du Jeu du jour (accueil repensé, lot 17).
  let { tile = false }: { tile?: boolean } = $props()
  const j = journeyLive()
  let p = $derived($j?.journey)
</script>

{#if p && tile}
  <a class="tile" href="#/accueil/voyage" aria-label={t('stageStrip.aria', { n: p.index + 1, ville: p.stage.name })}>
    <span class="t-top">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
      <span class="t-lab">{t('stageStrip.etape', { n: p.index + 1 })}</span>
    </span>
    <span class="t-name">{p.stage.name}</span>
    <span class="bar" aria-hidden="true"><span style:width="{Math.round(p.ratio * 100)}%"></span></span>
    <span class="t-s">{p.next ? t('stageStrip.avant', { xp: fmt(p.toNext), ville: p.next.name }) : t('stageStrip.boutVoyage')}</span>
  </a>
{:else if p}
  <a class="strip" href="#/accueil/voyage">
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>
    <span class="txt">
      <span class="s13"><b>{t('stageStrip.titreVille', { n: p.index + 1, ville: p.stage.name })}</b>
        <span class="muted">· {p.next ? t('stageStrip.avant', { xp: fmt(p.toNext), ville: p.next.name }) : t('stageStrip.boutVoyageMin')}</span></span>
      <span class="bar" aria-hidden="true"><span style:width="{Math.round(p.ratio * 100)}%"></span></span>
    </span>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
  </a>
{/if}

<style>
  .strip { display: flex; align-items: center; gap: 12px; background: var(--surface); border: 0; border-radius: var(--radius); padding: 10px 14px; color: var(--text); text-decoration: none; min-height: 48px; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 5px; min-width: 0; }
  .s13 { font-size: 13px; }
  .bar { height: 6px; background: var(--surface-2); border-radius: 999px; overflow: hidden; }
  .tile { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 6px; padding: 12px 14px; min-height: 112px; box-sizing: border-box; border: 0; border-radius: 18px; color: var(--text); text-decoration: none; }
  .t-top { display: flex; align-items: center; gap: 6px; }
  .t-lab { font-size: 13px; font-weight: 700; color: var(--text-2); }
  .t-name { font-family: var(--font-title); font-size: 19px; font-weight: 700; line-height: 1.15; overflow-wrap: anywhere; }
  .t-s { font-size: 12px; color: var(--text-2); }
  .tile .bar { height: 5px; margin-top: auto; }
  .bar span { display: block; height: 100%; background: var(--ocre); }
</style>
