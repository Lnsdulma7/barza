<script lang="ts">
  // Rappel affiché tant que les comptes sont simulés.
  import { t } from '../../i18n'
  import { COMPTE_OUVERT } from '../../engine/offre'
  let { code = false }: { code?: boolean } = $props()
</script>

{#if !COMPTE_OUVERT}<p class="apercu">{t(code ? 'compte.apercuCode' : 'compte.apercu')}</p>{/if}

<style>
  .apercu { margin: 0; padding: 10px 14px; border-radius: 10px; background: var(--surface-2); color: var(--text-2); font-size: 14px; line-height: 1.45; text-align: center; text-wrap: balance; }
</style>
