<script lang="ts">
  // Accueil, tout en bas : aperçu de la prochaine fête (VALIDÉ par Léo le 2026-12-16). Compte à rebours doux,
  // pas d'XP. Depuis v0.63 : seulement la veille (bandeau) ; le calendrier complet est dans le Profil.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import { FETES, feteItems } from '../../db/fetes-data'
  import { dansLabel, daysUntil, nextFete } from '../../engine/fetes'
  import { dayMonth, feteIcon, fetesLive } from '../fetes/store'
  import { reveal } from '../reveal'

  const ctx = fetesLive()
  const now = new Date()
  let next = $derived($ctx ? nextFete(FETES, now, $ctx.birthday) : undefined)
  let n = $derived(next ? feteItems(next.fete).length : 0)
</script>

{#if next && daysUntil(next.date, now) <= 1}
  <span class="lab" use:reveal>{t('prochaineFete.titre')}</span>
  <a class="card" use:reveal href="#/accueil/fete/{next.key}">
    <img src={feteIcon(next.fete.icone)} alt="" width="64" height="64" />
    <span class="t">
      <b lang={getTargetLang()}>{next.fete.ro}</b>
      <i>{dansLabel(daysUntil(next.date, now))} · {dayMonth(next.date)}</i>
      <span class="s">« {next.fete.salut.ro} »{n ? ` · ${t('prochaineFete.mots', { n })}` : ''}</span>
    </span>
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
  </a>
  <a class="cal" use:reveal href="#/profil/fetes">{t('prochaineFete.calendrier')}</a>
{/if}

<style>
  .lab { margin-top: 34px; margin-bottom: -4px; font-size: 17px; font-weight: 700; color: var(--text); }
  .card { display: flex; align-items: center; gap: 14px; background: var(--surface); border-radius: 18px; padding: 16px; color: var(--text); text-decoration: none; }
  .card img { width: 64px; height: 64px; flex: none; image-rendering: pixelated; }
  .t { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  .t b { font-family: var(--font-title); font-size: 20px; }
  .t i { font-style: normal; font-size: 14px; color: var(--ocre); }
  .cal { align-self: flex-start; display: inline-flex; align-items: center; min-height: 44px; font-size: 14px; font-weight: 600; color: var(--text); }
  .s { font-size: 13.5px; color: var(--text-2); }
</style>
