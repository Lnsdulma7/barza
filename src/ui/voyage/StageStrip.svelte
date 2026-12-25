<script lang="ts">
  import { t } from '../../i18n'
  // A0 · bandeau de l'étape du voyage (maquette A0-voyage, lot 9) : ouvre la carte (A1).
  import { STAGES } from '../../db/journey-data'
  import { preparerFilm } from '../villes/images'
  import { fmt, journeyLive } from './store'
  // `tile` : tuile en pointillés à côté du Jeu du jour (accueil repensé, lot 17).
  let { tile = false }: { tile?: boolean } = $props()
  const j = journeyLive()
  let p = $derived($j?.journey)

  // Un film attend sur « Ta route » : l'étiquette l'annonce sur la tuile, et ses images arrivent d'avance.
  let film = $derived($j?.film)
  let annonce = $derived(film?.annonce ? { ville: STAGES.find((s) => s.id === film.etape)?.name ?? '', texte: t(film.nouvelleVille ? 'filmsVille.nouvelleVille' : 'filmsVille.nouvelleHistoire') } : undefined)
  let numero = $derived(film?.numero)
  $effect(() => { if (tile && numero) preparerFilm(numero) })
</script>

{#if p && tile && annonce}
  <a class="tile" href="#/accueil/voyage" aria-label={t('filmsVille.tuileAria', { annonce: annonce.texte, ville: annonce.ville })}>
    <span class="etiquette">{annonce.texte}<i aria-hidden="true"></i></span>
    <span class="t-name">{annonce.ville}</span>
    <span class="voir">{t('filmsVille.voirHistoire')} <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 6h10M6.8 1.8 11 6l-4.2 4.2"/></svg></span>
  </a>
{:else if p && tile}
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
  /* Étiquette sobre (choix de Léo, 2026-12-24) : un léger rebond et un reflet, toutes les 10 s, trois fois, puis elle reste fixe. */
  .etiquette { position: relative; align-self: flex-start; overflow: hidden; height: 27px; padding: 0 10px; border-radius: 999px; background: #c5402f; color: #fff; font-size: 12.5px; font-weight: 800; line-height: 27px; transform-origin: 20% 60%; animation: rebond 10s 1s both 3; }
  .etiquette i { position: absolute; top: -6px; bottom: -6px; left: -40px; width: 22px; background: linear-gradient(90deg, #fff0, #ffffff80, #fff0); transform: skewX(-18deg); animation: reflet 10s 1s both 3; }
  .voir { margin-top: auto; font-size: 14px; font-weight: 800; }
  .voir svg { vertical-align: -1px; }
  @keyframes rebond { 0%, 11%, 100% { transform: none; } 1.8% { transform: scale(.97); } 5% { transform: scale(1.06) rotate(-1.2deg); } 8% { transform: scale(1.01) rotate(.8deg); } }
  @keyframes reflet { 0%, 5% { left: -40px; } 14%, 100% { left: 125px; } }
  :global(html.reduce-motion) .etiquette, :global(html.reduce-motion) .etiquette i { animation: none; }
  @media (prefers-reduced-motion: reduce) { .etiquette, .etiquette i { animation: none; } }
  .bar span { display: block; height: 100%; background: var(--ocre); }
</style>
