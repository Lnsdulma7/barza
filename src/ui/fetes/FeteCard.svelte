<script lang="ts">
  // Carte « Fête du jour » de l'accueil (maquette A0-fete, lot 10). Elle reste tant que la fête n'est pas faite.
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import type { Occurrence } from '../../engine/fetes'
  import { feteItems } from '../../db/fetes-data'
  import { dayMonth, feteIcon } from './store'

  let { occ }: { occ: Occurrence } = $props()
  let n = $derived(feteItems(occ.fete).length)
  const now = new Date()
  let isToday = $derived(occ.date.toDateString() === now.toDateString())
</script>

<a class="fete" href="#/accueil/fete/{occ.key}">
  <span class="ico"><img src={feteIcon(occ.fete.icone)} alt="" width="48" height="48" /></span>
  <span class="txt">
    <span class="label">{isToday ? t('feteCard.duJour') : t('feteCard.duDate', { date: dayMonth(occ.date) })}</span>
    <span lang={getTargetLang()} class="ro">{occ.fete.salut.ro}</span>
    <span class="muted s13">{t('feteCard.fiche', { fr: occ.fete.fr, n })}</span>
    <span class="ocre s12">{t('feteCard.reste')}</span>
  </span>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
</a>

<style>
  .fete { display: flex; gap: 14px; align-items: center; padding: 14px; color: var(--text); text-decoration: none;
    background: var(--surface); border: 0; border-radius: 10px; box-shadow: inset 0 0 0 3px var(--surface), inset 0 0 0 4px rgba(239, 106, 92, .55); }
  .ico { width: 60px; height: 60px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .label { font-size: 13px; font-weight: 700; color: var(--ocre); }
  .ro { font-family: var(--font-title); font-size: 20px; font-weight: 700; }
  .s13 { font-size: 13px; }
  .s12 { font-size: 12px; }
  .ocre { color: var(--ocre); }
</style>
