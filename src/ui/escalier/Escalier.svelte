<script lang="ts" module>
  import type { Snippet } from 'svelte'
  export interface Marche {
    title: string
    /** Sous-titre tant que la marche n'est pas faite. */
    sub: string
    /** Sous-titre une fois faite (par défaut « Fait »). */
    doneSub?: string
    done: boolean
    /** Contenu de la marche dépliée, au-dessus du bouton. */
    body?: Snippet
    cta: string
    /** Durée estimée, ex. « ≈ 3 min ». */
    minutes?: string
    onGo: () => void
  }
</script>

<script lang="ts">
  // « L'escalier » (choisi par Léo le 2026-12-19) : marches numérotées en losange plié,
  // seule la marche du moment est dépliée avec son bouton Braise. Toucher une autre marche l'ouvre.
  import { t } from '../../i18n'
  import { currentStep } from '../../engine/escalier'

  let { steps, fini }: { steps: Marche[]; fini?: Snippet } = $props()

  let cur = $derived(currentStep(steps.map((s) => s.done)))
  let picked = $state<number | null>(null)
  let open = $derived(picked ?? cur)
  let allDone = $derived(cur >= steps.length)
</script>

<ol class="steps">
  {#each steps as s, i (i)}
    {@const st = s.done ? 'done' : i === cur ? 'cur' : 'next'}
    <li class="step {st}" class:open={open === i}>
      <button class="head" aria-expanded={open === i} onclick={() => (picked = open === i ? -1 : i)}>
        <span class="node" aria-hidden="true">
          <svg width="40" height="40" viewBox="0 0 40 40">
            {#if st === 'done'}
              <path d="M20 2l18 18-18 18L2 20z" fill="var(--juste)" />
              <path d="M20 2l18 18H2z" fill="#fff" opacity=".18" />
              <path d="M13 20l5 5 9-10" stroke="#fff" stroke-width="3.2" fill="none" stroke-linecap="round" stroke-linejoin="round" />
            {:else if st === 'cur'}
              <path d="M20 2l18 18-18 18L2 20z" fill="var(--accent-btn)" />
              <path d="M20 2l18 18H2z" fill="#fff" opacity=".2" />
              <text x="20" y="26" font-size="16" font-weight="800" text-anchor="middle" fill="#fff">{i + 1}</text>
            {:else}
              <path d="M20 2l18 18-18 18L2 20z" fill="var(--surface-2)" />
              <text x="20" y="26" font-size="16" font-weight="800" text-anchor="middle" fill="var(--text-2)">{i + 1}</text>
            {/if}
          </svg>
        </span>
        <span class="txt">
          <span class="t">{s.title}</span>
          <span class="s">{s.done ? (s.doneSub ?? t('escalier.fait')) : s.sub}</span>
        </span>
      </button>
      {#if open === i}
        <div class="card marche">
          {#if s.body}{@render s.body()}{/if}
          <button class="btn block cta" class:braise={!s.done} class:secondary={s.done} onclick={s.onGo}>{s.done ? t('escalier.refaire') : s.cta}</button>
          <div class="meta"><span>{s.minutes ?? ''}</span><span>{t('escalier.etape', { n: i + 1, total: steps.length })}</span></div>
        </div>
      {/if}
    </li>
  {/each}
</ol>

{#if allDone && fini}
  <div class="card fini">{@render fini()}</div>
{/if}

<style>
  .steps { list-style: none; margin: 18px 0 0; padding: 0; display: grid; }
  .step { position: relative; padding-bottom: 14px; }
  .step:last-child { padding-bottom: 0; }
  .step::before { content: ''; position: absolute; left: 19px; top: 40px; bottom: 0; width: 2px; background: var(--line); }
  .step:last-child::before { display: none; }
  .step.done::before { background: var(--juste); }
  .head { display: flex; align-items: flex-start; gap: 14px; width: 100%; background: none; border: 0; padding: 0; text-align: left; color: inherit; cursor: pointer; font: inherit; min-height: 44px; }
  .node { width: 40px; height: 40px; flex: none; position: relative; z-index: 1; }
  .node svg { display: block; font-family: var(--font-title); }
  .txt { padding-top: 6px; min-width: 0; display: flex; flex-direction: column; }
  .t { font-weight: 800; font-size: 17px; line-height: 1.25; }
  .s { font-size: 14px; color: var(--text-2); margin-top: 1px; }
  .next .t, .done .t { color: var(--text-2); font-weight: 700; }
  .marche { margin: 10px 0 0 54px; display: grid; gap: 12px; animation: unfold .35s ease-out; transform-origin: top; }
  @keyframes unfold { from { opacity: 0; transform: perspective(500px) rotateX(-18deg); } }
  @media (prefers-reduced-motion: reduce) { .marche, .fini { animation: none; } }
  .cta { min-height: 56px; font-size: 18px; font-weight: 800; }
  .meta { display: flex; justify-content: space-between; font-size: 13px; font-weight: 600; color: var(--text-2); }
  .fini { margin-top: 18px; display: grid; justify-items: center; text-align: center; gap: 6px; animation: unfold .4s ease-out; }
</style>
