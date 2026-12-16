<script lang="ts" generics="T extends string">
  // Sélecteur à onglets des maquettes M1-M3 (7 jours / 30 jours / Tout…), en vrais boutons radio.
  let { options, value = $bindable(), label }: { options: { id: T; label: string }[]; value: T; label: string } = $props()
  const name = `seg-${Math.random().toString(36).slice(2, 8)}`
</script>

<div class="seg" role="radiogroup" aria-label={label}>
  {#each options as o (o.id)}
    <label class:on={value === o.id}>
      <input type="radio" {name} value={o.id} checked={value === o.id} onchange={() => (value = o.id)} />
      {o.label}
    </label>
  {/each}
</div>

<style>
  .seg { display: flex; background: var(--surface-2); border-radius: 10px; padding: 4px; }
  label {
    flex: 1; text-align: center; padding: 9px 0; min-height: 40px; box-sizing: border-box;
    font-size: 14px; font-weight: 600; color: var(--text-2); border-radius: 10px; cursor: pointer;
    position: relative;
  }
  label.on { color: var(--text); font-weight: 700; background: var(--bg); }
  label:has(input:focus-visible) { outline: 3px solid var(--ocre); outline-offset: 1px; }
  input { position: absolute; opacity: 0; inset: 0; margin: 0; cursor: pointer; }
</style>
