<script lang="ts">
  // Feuille du bas : titre, contenu ; toucher le fond ou Échap la ferme.
  import type { Snippet } from 'svelte'

  let { title, onclose, children }: { title: string; onclose: () => void; children: Snippet } = $props()
  const uid = $props.id()
  let box = $state<HTMLElement>()
  $effect(() => box?.focus())
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />
<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="t-{uid}" tabindex="-1" bind:this={box}>
  <div class="handle" aria-hidden="true"></div>
  <h1 id="t-{uid}">{title}</h1>
  {@render children()}
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0, 0, 0, .55); z-index: 20; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 21; max-width: 560px; margin: 0 auto; background: var(--surface); color: var(--text); border-radius: 18px 18px 0 0; padding: 10px 20px calc(28px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 14px; outline: none; }
  h1 { margin: 0; font-size: 24px; font-weight: 700; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
</style>
