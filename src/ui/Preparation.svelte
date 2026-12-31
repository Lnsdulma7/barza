<script lang="ts">
  // Page de quelques secondes après un changement de langue d'interface : les mots installés sont recopiés avec les
  // traductions de la nouvelle langue (voir content/gloss-slim.ts). Elle disparaît d'elle-même quand c'est prêt.
  import { t } from '../i18n'
  import Cigogne from './Cigogne.svelte'
  import { packsReady } from '../db/startup'
  import { PREPARATION_KEY } from '../db/packs-sync'

  let visible = $state(localStorage.getItem(PREPARATION_KEY) === '1')
  if (visible) {
    packsReady.finally(() => {
      localStorage.removeItem(PREPARATION_KEY)
      visible = false
    })
  }
</script>

{#if visible}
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
