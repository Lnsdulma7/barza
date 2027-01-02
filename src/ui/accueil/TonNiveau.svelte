<script lang="ts">
  // « Ton niveau » par compétence (maquette validée le 2026-12-20). Le niveau par compétence n'est PAS encore mesuré :
  // ces valeurs sont celles de la maquette, affichées à la demande de Léo (2026-12-24). À brancher avant toute publication sur les stores ou à d’autres apprenants.
  import { t } from '../../i18n'
  import { reveal } from '../reveal'
  /** Langue neuve (pas le roumain) : aucune mesure encore, on part de A1. */
  let { debut = false }: { debut?: boolean } = $props()
  const COMPETENCES_MAQUETTE = [
    { cle: 'ecouter', niveau: 'B1', pct: 62, fort: true },
    { cle: 'lire', niveau: 'B1+', pct: 78, fort: true },
    { cle: 'ecrire', niveau: 'A2+', pct: 40, fort: false },
    { cle: 'parlerComp', niveau: 'A2+', pct: 34, fort: false },
  ] as const
  const COMPETENCES = $derived(debut
    ? (['ecouter', 'lire', 'ecrire', 'parlerComp'] as const).map((cle) => ({ cle, niveau: 'A1', pct: 4, fort: false }))
    : COMPETENCES_MAQUETTE)
</script>

<h2 class="lab" use:reveal>{t('accueil.tonNiveau')}</h2>
<div class="carte" use:reveal>
  <div class="grille">
    {#each COMPETENCES as c (c.cle)}
      <div>
        <div class="tete"><span>{t(`accueil.${c.cle}`)}</span><b>{c.niveau}</b></div>
        <div class="piste" aria-hidden="true"><i class:fort={c.fort} style="width:{c.pct}%"></i></div>
      </div>
    {/each}
  </div>
  <span class="objectif">{t(debut ? 'accueil.objectifNiveauDebut' : 'accueil.objectifNiveau')}</span>
</div>

<style>
  .lab { margin: 34px 0 -4px; font-size: 17px; font-weight: 700; line-height: 1.45; color: var(--text); }
  .carte { display: flex; flex-direction: column; gap: 14px; padding: 16px; border-radius: 18px; background: var(--surface); }
  .grille { display: grid; grid-template-columns: 1fr 1fr; gap: 14px 20px; }
  .tete { display: flex; justify-content: space-between; gap: 8px; margin-bottom: 6px; font-size: 14px; font-weight: 600; }
  .piste { height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--text) 9%, transparent); overflow: hidden; }
  .piste i { display: block; height: 100%; border-radius: inherit; background: var(--ocre); }
  .piste i.fort { background: var(--accent-btn); }
  .objectif { font-size: 13px; color: var(--text-2); }
</style>
