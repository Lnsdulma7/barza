<script lang="ts">
  // Page affichée pendant que les mots embarqués sont recopiés dans la base du téléphone : premier lancement après
  // une mise à jour, ou changement de langue d'interface (voir content/gloss-slim.ts). Elle disparaît toute seule.
  import { t } from '../i18n'
  import Cigogne from './Cigogne.svelte'
  import { preparation } from './preparation.svelte'
</script>

{#if preparation.active}
  <div class="prep" role="status" aria-live="polite">
    <Cigogne humeur="encourage" taille={120} />
    <h1>{t('preparation.titre')}</h1>
    <p>{t('preparation.texte')}</p>
  </div>
{/if}

<style>
  .prep { position: fixed; inset: 0; z-index: 90; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 12px; padding: 32px; text-align: center; background: var(--bg); color: var(--text); }
  h1 { margin: 0; font-size: 22px; }
  p { margin: 0; max-width: 28ch; color: var(--text-2); }
</style>
