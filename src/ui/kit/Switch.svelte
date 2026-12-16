<script lang="ts">
  // Interrupteur dessiné (audit UX/UI 2026-12-16) : remplace les cases à cocher natives des réglages.
  // Reste une vraie case à cocher (role="switch") : clavier, lecteur d'écran et onchange inchangés.
  import type { HTMLInputAttributes } from 'svelte/elements'
  let { label, hint, ...rest }: { label: string; hint?: string } & HTMLInputAttributes = $props()
</script>

<label class="sw-row">
  <span class="sw-txt"><span>{label}</span>{#if hint}<span class="sw-hint">{hint}</span>{/if}</span>
  <input type="checkbox" role="switch" class="sw" {...rest} />
</label>

<style>
  .sw-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; min-height: 56px; cursor: pointer; }
  .sw-txt { display: flex; flex-direction: column; gap: 2px; }
  .sw-hint { font-size: 13px; color: var(--text-2); }
  .sw {
    appearance: none; -webkit-appearance: none; margin: 0; flex: none; cursor: pointer;
    width: 52px; height: 32px; border-radius: 999px; position: relative;
    background: var(--surface-2); box-shadow: inset 0 2px 3px rgba(0,0,0,.35);
    transition: background .18s ease;
  }
  .sw::after {
    content: ""; position: absolute; top: 4px; left: 4px; width: 24px; height: 24px; border-radius: 50%;
    background: var(--text-2); box-shadow: 0 2px 3px rgba(0,0,0,.4);
    transition: transform .18s ease, background .18s ease;
  }
  .sw:checked { background: var(--accent-btn); }
  .sw:checked::after { transform: translateX(20px); background: #fff; }
  .sw:disabled { opacity: .45; cursor: default; }
  .sw:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
</style>
