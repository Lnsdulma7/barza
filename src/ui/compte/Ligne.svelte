<script lang="ts">
  // Un compte connu : portrait, prénom, adresse.
  import type { Compte } from '../../engine/compte'
  import Portrait from './Portrait.svelte'
  let { compte, taille = 48 }: { compte: Compte; taille?: number } = $props()
</script>

<Portrait {taille} />
<span class="grow">{#if compte.prenom}<b>{compte.prenom}</b>{/if}<span>{compte.email}</span></span>

<style>
  .grow { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .grow > span { font-size: 14px; color: var(--text-2); overflow: hidden; text-overflow: ellipsis; }
</style>
