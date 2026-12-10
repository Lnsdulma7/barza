<script lang="ts" module>
  export interface PickOption { value: string; label: string; count?: number; lang?: string }
</script>

<script lang="ts">
  // Feuille de choix dans la DA (remplace les <select> natifs d'Android, demande de Léo du 2026-12-10).
  // Une option par ligne, coche ocre sur l'option active, compte facultatif à droite.
  import { onMount } from 'svelte'

  let { title, options, value, onpick, onclose }: {
    title: string
    options: PickOption[]
    value: string
    onpick: (v: string) => void
    onclose: () => void
  } = $props()

  let sheet: HTMLDivElement
  onMount(() => {
    // Focus sur l'option active (ou la première) pour le clavier et les lecteurs d'écran.
    const el = sheet.querySelector<HTMLButtonElement>('button[aria-checked="true"]') ?? sheet.querySelector('button.opt')
    el?.focus({ preventScroll: true })
  })

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') { e.preventDefault(); onclose() }
  }
  function pick(v: string) {
    onpick(v)
    onclose()
  }
  const uid = `pick-${Math.random().toString(36).slice(2, 8)}`
</script>

<svelte:window onkeydown={onKey} />

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-labelledby={uid} bind:this={sheet}>
  <div class="handle" aria-hidden="true"></div>
  <h2 id={uid}>{title}</h2>
  <div class="frise" aria-hidden="true"></div>
  <div class="list" role="radiogroup" aria-labelledby={uid}>
    {#each options as o (o.value)}
      <button class="opt" class:on={o.value === value} role="radio" aria-checked={o.value === value} onclick={() => pick(o.value)}>
        <span class="mark" aria-hidden="true">
          {#if o.value === value}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>
          {/if}
        </span>
        <span class="lbl" lang={o.lang}>{o.label}</span>
        {#if o.count !== undefined}<span class="n">{o.count}</span>{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; animation: fade .15s ease-out; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; max-height: 80dvh;
    background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0;
    padding: 10px 16px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px;
    animation: up .2s ease-out; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  h2 { margin: 0 4px; font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .list { overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 2px; }
  .opt { display: flex; align-items: center; gap: 12px; min-height: 52px; padding: 0 14px; text-align: left;
    background: var(--surface-2); color: var(--text); border: 1px solid var(--line); border-radius: var(--radius-s);
    font: inherit; font-size: 16px; font-weight: 600; cursor: pointer; }
  .opt.on { border-color: var(--ocre); }
  .mark { width: 22px; height: 22px; flex: none; border-radius: 999px; border: 2px solid var(--line); display: grid; place-items: center; }
  .opt.on .mark { background: var(--ocre); border-color: var(--ocre); }
  .lbl { flex: 1; min-width: 0; }
  .n { font-size: 13px; font-weight: 700; color: var(--text-2); background: var(--surface); border-radius: 999px; padding: 2px 9px; }
  @keyframes up { from { transform: translateY(24px); opacity: 0; } }
  @keyframes fade { from { opacity: 0; } }
  :global(.reduce-motion) .sheet, :global(.reduce-motion) .scrim { animation: none; }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim { animation: none; } }
</style>
