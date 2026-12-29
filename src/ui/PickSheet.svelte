<script lang="ts" module>
  export interface PickOption { value: string; label: string; count?: number; lang?: string }
</script>

<script lang="ts">
  // Feuille de choix dans la DA « Broderie » (2026-12-10) : remplace les listes déroulantes natives
  // d'Android (filtres de Mes cartes). Un seul choix ; toucher une ligne choisit et ferme.
  import { t } from '../i18n'
  import { onMount } from 'svelte'

  let { title, options, value, onpick, onclose }: {
    title: string
    options: PickOption[]
    value: string
    onpick: (v: string) => void
    onclose: () => void
  } = $props()

  let list = $state<HTMLDivElement | undefined>(undefined)
  onMount(() => {
    // Focus sur le choix actuel (clavier, lecteur d'écran) et on le garde visible.
    const cur = list?.querySelector<HTMLButtonElement>('[aria-checked="true"]') ?? list?.querySelector('button')
    cur?.focus({ preventScroll: true })
    cur?.scrollIntoView({ block: 'nearest' })
  })
  function onKey(e: KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation()
      onclose()
    }
  }
</script>

<svelte:window onkeydown={onKey} />

<div class="scrim" role="presentation" onclick={onclose}></div>
<div class="sheet" role="dialog" aria-modal="true" aria-label={title}>
  <div class="handle" aria-hidden="true"></div>
  <div class="head">
    <h2>{title}</h2>
    <button class="close" aria-label={t('pickSheet.fermer')} onclick={onclose}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--text-2)" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
    </button>
  </div>
  <div class="frise" aria-hidden="true"></div>
  <div class="list" role="radiogroup" aria-label={title} bind:this={list}>
    {#each options as o (o.value)}
      <button role="radio" aria-checked={o.value === value} class="opt" class:on={o.value === value} onclick={() => { onpick(o.value); onclose() }}>
        <span class="label" lang={o.lang}>{o.label}</span>
        {#if o.count !== undefined}<span class="count">{o.count}</span>{/if}
        <span class="tick" aria-hidden="true">
          {#if o.value === value}
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>
          {/if}
        </span>
      </button>
    {/each}
  </div>
</div>

<style>
  .scrim { position: fixed; inset: 0; background: rgba(0,0,0,.55); z-index: 30; animation: fade .15s ease-out; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 31; max-width: 560px; margin: 0 auto; max-height: 75dvh; background: var(--surface); border-top: 1px solid var(--line); border-radius: 18px 18px 0 0; padding: 10px 16px calc(16px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 10px; animation: up .2s ease-out; }
  .handle { width: 44px; height: 5px; border-radius: 999px; background: var(--line); align-self: center; }
  .head { display: flex; align-items: center; justify-content: space-between; }
  h2 { margin: 0; font-family: var(--font-title); font-size: 22px; font-weight: 700; }
  .close { width: 44px; height: 44px; display: grid; place-items: center; background: none; border: 0; padding: 0; cursor: pointer; margin-right: -10px; }
  .list { overflow-y: auto; display: flex; flex-direction: column; gap: 6px; padding: 4px 0; }
  .opt { display: flex; align-items: center; gap: 10px; flex: none; width: 100%; min-height: 52px; padding: 8px 14px; text-align: left; background: var(--surface-2); color: var(--text); border: 0; border-radius: var(--radius-s); font: inherit; font-size: 16px; font-weight: 500; cursor: pointer; }
  .opt.on { background: color-mix(in srgb, var(--ocre) 14%, var(--surface-2)); font-weight: 700; }
  .opt:focus-visible { outline: 3px solid var(--ocre); outline-offset: 2px; }
  .label { flex: 1; min-width: 0; }
  .count { font-size: 13px; font-weight: 600; color: var(--text-2); }
  .tick { width: 26px; height: 26px; flex: none; border-radius: 999px; display: grid; place-items: center; border: 2px solid var(--line); }
  .opt.on .tick { background: var(--ocre); border-color: var(--ocre); }
  @keyframes up { from { transform: translateY(24px); opacity: 0; } }
  @keyframes fade { from { opacity: 0; } }
  @media (prefers-reduced-motion: reduce) { .sheet, .scrim { animation: none; } }
</style>
