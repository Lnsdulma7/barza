<script lang="ts">
  // Portrait rond du compte : la tête de Barza au foulard rouge.
  import { tete } from '../social/images'
  let { taille = 48 }: { taille?: number } = $props()
</script>

<span style:width="{taille}px" style:height="{taille}px"><img src={tete('leo')} alt="" /></span>

<style>
  span { flex: none; border-radius: 50%; overflow: hidden; background: color-mix(in srgb, var(--accent) 16%, var(--surface)); }
  img { width: 100%; height: 100%; object-fit: cover; display: block; }
</style>
