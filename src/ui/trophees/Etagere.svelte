<script lang="ts">
  // Accueil, entre « Ta garde-robe » et « Prochaine fête » : l'étagère des trophées (S1, CHOISIE par Léo le 2026-12-19).
  // Les 5 dernières médailles gagnées, le compte par métal, et le prochain palier le plus proche avec sa jauge.
  import { t } from '../../i18n'
  import { mesure, palier, TROPHEES } from '../../db/trophees-data'
  import { objectif, PALIER_FR } from '../../engine/trophees'
  import { reveal } from '../reveal'
  import Medaille from './Medaille.svelte'
  import Planche from './Planche.svelte'
  import { tropheesLive } from './store'

  const st = tropheesLive()
  const BASE = TROPHEES.filter((t) => t.cat !== 'spe')
  let items = $derived($st ? BASE.map((def) => ({ def, p: palier(def, $st), n: mesure(def, $st), parfait: !!$st.recs[def.id]?.p, last: $st.recs[def.id]?.last ?? '' })) : [])
  let won = $derived(items.filter((i) => i.p > 0))
  let recent = $derived([...won].sort((a, b) => b.last.localeCompare(a.last) || b.p - a.p).slice(0, 5))
  let counts = $derived([3, 2, 1].map((p) => won.filter((i) => i.p === p).length))
  let goal = $derived(objectif(items))
</script>

{#if $st}
  <span class="lab" use:reveal>{t('etagere.titre')}</span>
  <a class="card shelf" use:reveal href="#/accueil/trophees">
    <span class="row-m">
      {#if recent.length}
        {#each recent as i (i.def.id)}<Medaille def={i.def} palier={i.p} taille={56} />{/each}
      {:else}
        {#each BASE.slice(0, 3) as def (def.id)}<Medaille {def} palier={0} taille={56} />{/each}
      {/if}
    </span>
    <Planche />
    <span class="row">
      <span class="k"><b>{t('etagere.nb', { n: won.length })}</b> <span class="muted">{t('etagere.sur', { n: BASE.length })}</span></span>
      <span class="dots">
        {#each counts as c, k}<span class="d"><i class="dot p{3 - k}" aria-hidden="true"></i><span class="sr">{t('etagere.palier', { nom: PALIER_FR[3 - k] })}</span> {c}</span>{/each}
      </span>
    </span>
    {#if goal}
      <span class="goal">
        <b>{t('etagere.prochain', { nom: goal.def.nom, palier: PALIER_FR[goal.info.palier].toLowerCase() })}</b>
        <span class="muted">{goal.info.manqueParfait ? t('etagere.manqueParfait') : t('etagere.victoires', { n: goal.info.n, seuil: goal.info.seuil })}</span>
        <span class="bar p{goal.info.palier}"><i style="width:{Math.min(100, (goal.info.n / goal.info.seuil) * 100)}%"></i></span>
      </span>
    {:else if !recent.length}
      <span class="muted s13">{t('etagere.premiere')}</span>
    {/if}
  </a>
{/if}

<style>
  .lab { margin-top: 34px; margin-bottom: -4px; font-size: 17px; font-weight: 700; color: var(--text); }
  .shelf { display: flex; flex-direction: column; gap: 0; text-decoration: none; color: var(--text); }
  .shelf:active { transform: translateY(1px); }
  .row-m { display: flex; justify-content: space-around; align-items: flex-end; padding: 2px 4px 0; position: relative; z-index: 1; min-height: 66px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; }
  .k b { font-size: 15px; }
  .dots { display: flex; gap: 10px; font-weight: 800; font-size: 14px; }
  .d { display: flex; align-items: center; gap: 4px; }
  .dot { width: 14px; height: 14px; border-radius: 50%; display: inline-block; }
  .dot.p1 { background: radial-gradient(circle at 35% 30%, #f2c08c, #a8652f 60%, #6e3f1c); }
  .dot.p2 { background: radial-gradient(circle at 35% 30%, #fff, #b9c0c8 60%, #6d7480); }
  .dot.p3 { background: radial-gradient(circle at 35% 30%, #fff3b8, #d9a527 60%, #8a5d0e); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  .goal { display: flex; flex-direction: column; gap: 2px; margin-top: 12px; font-size: 14px; }
  .bar { height: 8px; border-radius: 9px; background: color-mix(in srgb, var(--text) 8%, transparent); overflow: hidden; margin-top: 6px; }
  .bar i { display: block; height: 100%; border-radius: 9px; }
  .bar.p1 i { background: linear-gradient(90deg, #a8652f, #e0a06a); }
  .bar.p2 i { background: linear-gradient(90deg, #9aa3ad, #d6dbe1); }
  .bar.p3 i { background: linear-gradient(90deg, #d9a527, #ffe07a); }
  .s13 { font-size: 13px; margin-top: 10px; }
</style>
