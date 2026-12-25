<script lang="ts">
  // Ligne de titre : retour éventuel, titre, pastille « Aperçu » et action à droite.
  import type { Snippet } from 'svelte'
  import { t } from '../../i18n'
  import { SOCIAL_APERCU } from '../../engine/offre'

  let { titre = '', retour, action }: { titre?: string; retour?: string; action?: Snippet } = $props()
</script>

<header class="haut">
  {#if retour}
    <a class="rond" href={retour} aria-label={t('social.retour')}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></a>
  {/if}
  {#if titre}<h1>{titre}</h1>{/if}
  {#if SOCIAL_APERCU}<span class="apercu">{t('social.apercu')}</span>{/if}
  <span class="fin">{@render action?.()}</span>
</header>
