<script lang="ts">
  // Rappel affiché tant que les comptes sont simulés.
  import type { Snippet } from 'svelte'
  import { t } from '../../i18n'
  import { COMPTE_OUVERT } from '../../engine/offre'
  let { code = false, children }: { code?: boolean; children?: Snippet } = $props()
</script>

{#if !COMPTE_OUVERT}<div class="apercu">{t(code ? 'compte.apercuCode' : 'compte.apercu')}{@render children?.()}</div>{/if}

<style>
  .apercu { margin: 0; padding: 10px 14px; border-radius: 10px; background: var(--surface-2); color: var(--text-2); font-size: 14px; line-height: 1.45; text-align: center; text-wrap: balance; }
  .apercu :global(button) { display: block; min-height: 44px; margin: 0 auto -8px; padding: 0 8px; background: none; border: 0; color: inherit; font: inherit; text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
</style>
