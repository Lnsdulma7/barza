<script lang="ts">
  // Pas de messagerie : on encourage avec un mot tout fait, dans la langue que l'ami apprend.
  let { mots }: { mots: string[] } = $props()
  let envoye = $state('')
</script>

<div class="mots">
  {#each mots as m (m)}
    <button class="mot" class:on={envoye === m} aria-pressed={envoye === m} lang="und" onclick={() => (envoye = envoye === m ? '' : m)}>{m}</button>
  {/each}
</div>
