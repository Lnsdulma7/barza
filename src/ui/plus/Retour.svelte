<script lang="ts">
  // Flèche de retour des pages du parcours d'abonnement.
  import { t } from '../../i18n'
  let { vers }: { vers: string } = $props()
</script>

<a class="retour" href={vers} aria-label={t('plus.retour')}><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></a>

<style>
  .retour { width: 44px; height: 44px; margin-left: -10px; display: grid; place-items: center; color: var(--text-2); }
</style>
