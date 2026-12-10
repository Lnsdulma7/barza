<script lang="ts">
  // Carte « Fête du jour » de l'accueil (maquette A0-fete, lot 10). Elle reste tant que la fête n'est pas faite.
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
    <span class="label">{isToday ? 'Fête du jour' : `Fête du ${dayMonth(occ.date)}`}</span>
    <span lang="ro" class="ro">{occ.fete.salut.ro}</span>
    <span class="muted s13">{occ.fete.fr} · une fiche et 12 exercices sur {n} mots</span>
    <span class="ocre s12">Elle reste ici tant que tu ne l’as pas faite</span>
  </span>
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
</a>

<style>
  .fete { display: flex; gap: 14px; align-items: center; padding: 14px; color: var(--text); text-decoration: none;
    background: var(--surface); border: 2px solid var(--ocre); border-radius: 12px; box-shadow: inset 0 0 0 3px var(--surface), inset 0 0 0 4px rgba(239, 106, 92, .55); }
  .ico { width: 60px; height: 60px; flex: none; display: grid; place-items: center; background: var(--surface-2); border-radius: 10px; }
  .ico img { image-rendering: pixelated; }
  .txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .label { font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--ocre); }
  .ro { font-family: var(--font-title); font-size: 20px; font-weight: 700; }
  .s13 { font-size: 13px; }
  .s12 { font-size: 12px; }
  .ocre { color: var(--ocre); }
</style>
