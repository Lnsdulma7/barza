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
    width: 50px; height: 30px; border-radius: 16px; position: relative;
    background: var(--surface-2); border: 2px solid var(--sq-off);
    transition: background-color .25s, border-color .25s; -webkit-tap-highlight-color: transparent;
  }
  .sw::after {
    content: ""; position: absolute; top: 2px; left: 2px; width: 22px; height: 22px; border-radius: 50%;
    background: var(--surface); border: 2px solid var(--sq-off); box-shadow: 0 3px 0 var(--sq-off-d); transform: translateY(-1px);
    transition: left .28s cubic-bezier(.3, 1.6, .5, 1), border-color .2s, box-shadow .12s, transform .12s;
  }
  .sw:active::after { transform: translateY(1px) scale(.92); box-shadow: 0 0 0 var(--sq-off-d); }
  .sw:checked { background: var(--sq-on); border-color: var(--sq-on); }
  .sw:checked::after { left: 22px; border-color: var(--sq-on-d); box-shadow: 0 3px 0 var(--sq-on-d); }
  .sw:disabled { opacity: .45; cursor: default; }
  .sw:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
</style>
