<script lang="ts">
  // Message sous la correction quand un objet a évité la perte d'un cœur (O1, O2).
  import { objetIcon } from '../coeurs/store'
  import { PROTECTION_TEXT } from './session.svelte'
  import type { Protection } from '../../engine/objets'
  let { by }: { by: Protection } = $props()
</script>

<div class="prot" role="status"><img src={objetIcon(by)} alt="" width="20" height="20" /><span>{PROTECTION_TEXT[by]}</span></div>

<style>
  .prot { display: flex; gap: 8px; align-items: center; padding: 8px 10px; background: #2a2416; border-left: 3px solid var(--ocre); border-radius: 8px; font-size: 13px; }
  img { image-rendering: pixelated; flex: none; }
</style>
