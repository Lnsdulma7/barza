<script lang="ts">
  // Lien discret sous « Continuer » dans un bandeau de verdict : ouvre la feuille de signalement.
  import { t } from '../../i18n'
  import type { Contexte } from '../../engine/signalement'
  import { signaler } from './etat.svelte'

  let { ctx }: { ctx: Contexte } = $props()
</script>

<button type="button" class="sig" data-fx="aucun" onclick={() => signaler(ctx)}>{t('signalement.lien')}</button>

<style>
  .sig { align-self: center; min-height: 44px; padding: 0 12px; background: none; border: 0; color: var(--v-tx, var(--text-2)); font: inherit; font-size: 14px; text-decoration: underline; cursor: pointer; opacity: .9; }
  .sig:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
</style>
