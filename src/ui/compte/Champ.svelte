<script lang="ts">
  // Champ d'une carte de saisie (prénom ou adresse).
  import type { FullAutoFill } from 'svelte/elements'
  let { valeur = $bindable(), nom, type = 'text', remplissage }: { valeur: string; nom: string; type?: 'text' | 'email'; remplissage: FullAutoFill } = $props()
</script>

<div class="champ"><input {type} autocomplete={remplissage} autocapitalize={type === 'email' ? 'none' : 'words'} maxlength={type === 'email' ? 254 : 40} aria-label={nom} placeholder={nom} bind:value={valeur} /></div>
