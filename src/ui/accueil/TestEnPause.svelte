<script lang="ts">
  // Accueil : carte « Test de niveau en pause » (planche parcours4, écran 16), seulement tant qu'un test quitté n'est pas repris.
  import { liveQuery } from 'dexie'
  import { t } from '../../i18n'
  import { db } from '../../db/db'
  import { openPlacementTest } from '../onboarding/state.svelte'
  import { NB_QUESTIONS } from '../../engine/placement'
  import { getTargetLang } from '../../engine/langs'
  import { pauseOf } from '../onboarding/placement-data'

  const pause = liveQuery(async () => {
    // Seulement le test de la langue apprise : celui d'une autre langue attend qu'on y revienne.
    return Object.keys(await pauseOf(getTargetLang(), (await db.profile.get('me'))?.testEnPause)).length
  })
  let faites = $derived($pause ?? 0)
  // Environ 10 s par question restante, arrondi à la minute supérieure.
  let minutes = $derived(Math.max(1, Math.ceil(((NB_QUESTIONS - Math.min(faites, NB_QUESTIONS - 1)) * 10) / 60)))
</script>

{#if faites > 0}
  <div class="card tp">
    <span class="label">{t('testPause.titre')}</span>
    <span class="muted s13">{t('testPause.detail', { min: minutes })}</span>
    <button class="btn block" onclick={openPlacementTest}>{t('testPause.reprendre')}</button>
  </div>
{/if}

<style>
  .tp { display: flex; flex-direction: column; gap: 8px; margin: 12px 0; }
  .label { font-weight: 800; }
  .s13 { font-size: 13px; }
</style>
