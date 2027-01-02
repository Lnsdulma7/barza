<script lang="ts">
  import { t } from '../../i18n'
  import { msg } from '../../i18n/lazy'
  // Résultat du test de positionnement (planche parcours4, écran 13) : niveau de départ, ce que l'apprenant disait savoir,
  // puis une jauge par bloc mesuré. Écrit et oral ne sont pas mesurés : on ne les affiche pas.
  import './onboarding.css'
  import { ressentiCecr, startsAtA1, type NiveauBloc, type PlacementResult, type Ressenti } from '../../engine/placement'

  let { result, ressenti, lang = 'ro', onNext }: { result: PlacementResult; ressenti?: Ressenti; lang?: string; onNext: () => void } = $props()

  // Échelle de la jauge : test roumain A2 (sous le plancher) à C1, test anglais A1 à B2.
  const ECHELLE: NiveauBloc[] = startsAtA1(lang) ? ['A1', 'A2', 'B1', 'B2'] : ['A2', 'B1', 'B2', 'C1']
  const part = (l: NiveauBloc) => `${((ECHELLE.indexOf(l) + 1) / ECHELLE.length) * 100}%`
</script>

<div class="ob">
  <div class="ob-top"><span></span></div>
  {#if result.aucune}
    <h1 class="titre">{t('placementResult.aucune.titre')}</h1>
    <p class="niveau petit">{t('placementResult.aucune.niveau')}</p>
    <p class="desc">{t('placementResult.aucune.desc')}</p>
  {:else}
    <h1 class="titre">{t('placementResult.titre')}</h1>
    <p class="niveau">{result.label}</p>
    <p class="desc">{msg(`placementResult.niveaux.${result.level}`)}</p>
  {/if}

  {#if ressenti !== undefined}
    <div class="duo">
      <span>{t('placementResult.estimais', { niveau: ressentiCecr(ressenti, lang) })}</span>
      <span>{t('placementResult.mesure')} <b>{result.aucune ? t('placementResult.rienEncore') : result.level}</b></span>
    </div>
  {/if}

  {#if result.blocs?.length}
    <ul class="jauges" aria-label={t('placementResult.jaugesAria')}>
      {#each result.blocs as b}
        <li>
          <span class="nom">{msg(`placementResult.blocs.${b.id}`)}</span>
          <span class="piste" role="img" aria-label={b.zero ? t('placementResult.rienEncore') : b.level}>{#if !b.zero}<i style:width={part(b.level)}></i>{/if}</span>
          <span class="niv">{b.zero ? '—' : b.level}</span>
        </li>
      {/each}
    </ul>
  {/if}
  {#if result.skippedBlocks.includes('ecoute')}
    <p class="muted small">{t('placementResult.ecouteNonCompte')}</p>
  {/if}

  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onNext}>{t('placementResult.continuer')}</button></div>
</div>

<style>
  .titre { margin: 20px 0 0; font-size: 22px; font-weight: 800; }
  .niveau { margin: 6px 0 0; font-family: var(--font-title); font-size: 44px; font-weight: 800; line-height: 1.1; }
  .niveau.petit { font-size: 32px; }
  .desc { margin: 6px 0 0; font-size: 15px; color: var(--text-2); line-height: 1.45; }
  .small { font-size: 13px; }
  .duo { display: flex; justify-content: space-between; gap: 12px; margin-top: 16px; padding: 10px 14px; background: var(--surface); border: 1.5px solid var(--line); border-radius: 14px; font-size: 13px; color: var(--text-2); }
  .duo b { color: var(--text); }
  .jauges { list-style: none; margin: 18px 0 0; padding: 0; display: grid; gap: 14px; }
  .jauges li { display: flex; align-items: center; gap: 12px; }
  .nom { width: 96px; flex: none; font-size: 14px; font-weight: 700; }
  .piste { flex: 1; height: 12px; border-radius: 999px; background: var(--surface-2); overflow: hidden; }
  .piste i { display: block; height: 100%; border-radius: 999px; background: linear-gradient(90deg, #e8890c, #ffc94a 60%, #ffe9a0); box-shadow: 0 0 6px rgba(255, 190, 70, .6); }
  .niv { width: 28px; text-align: right; font-size: 13px; font-weight: 800; }
</style>
