<script lang="ts">
  // Haut des pages du compte : retour et titre centré.
  import { t } from '../../i18n'
  let { titre = '', retour }: { titre?: string; retour: string } = $props()
</script>

<div class="haut">
  <a href={retour} aria-label={t('commun.retour')}><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg></a>
  {#if titre}<h1>{titre}</h1>{/if}
</div>
