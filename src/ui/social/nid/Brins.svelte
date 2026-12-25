<script lang="ts">
  import type { Brindille } from './brindilles'
  let { liste }: { liste: Brindille[] } = $props()
</script>

{#each liste as b, i (i)}
  <polygon points={b.dessus} fill={b.teinte} />
  <polygon points={b.dessous} fill={b.teinte} style="filter:brightness(.8)" />
{/each}
