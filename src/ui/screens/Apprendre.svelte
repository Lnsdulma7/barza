<script lang="ts">
  // L0 · Apprendre : sélecteur Grammaire / Conjugaisons (maquettes lots 6 et 7, validées le 2026-12-09).
  // Même interface que la version du fil Grammaire (prop `side`, snippet `conjugaisons`) pour fusionner sans heurt.
  import type { Snippet } from 'svelte'
  import { go } from '../router.svelte'
  import Bientot from './Bientot.svelte'

  let { side = 'grammaire', conjugaisons }: { side?: 'grammaire' | 'conjugaisons'; conjugaisons?: Snippet } = $props()

  function pick(s: 'grammaire' | 'conjugaisons') {
    go('apprendre', s === 'grammaire' ? '' : 'conjugaisons')
  }
</script>

<section>
  <header class="head">
    <span class="muted small">{side === 'conjugaisons' ? '60 verbes · 7 temps' : 'Leçons courtes'}</span>
    <h1>Apprendre</h1>
  </header>
  <div class="seg" role="tablist" aria-label="Grammaire ou conjugaisons">
    <button role="tab" aria-selected={side === 'grammaire'} onclick={() => pick('grammaire')}>Grammaire</button>
    <button role="tab" aria-selected={side === 'conjugaisons'} onclick={() => pick('conjugaisons')}>Conjugaisons</button>
  </div>
  <div class="frise" aria-hidden="true"></div>

  {#if side === 'conjugaisons' && conjugaisons}
    {@render conjugaisons()}
  {:else}
    <Bientot titre="Grammaire" phase="phase 3" contenu={['Leçons courtes avec exemples', 'Exercices et mémos']} />
  {/if}
</section>

<style>
  .head { display: flex; flex-direction: column; gap: 2px; padding: 4px 4px 12px; }
  .head h1 { margin: 0; font-size: 28px; font-weight: 700; }
  .small { font-size: 13px; }
  .seg { display: flex; background: var(--surface); border: 1px solid var(--line); border-radius: 12px; padding: 4px; margin-bottom: 14px; }
  .seg button { flex: 1; min-height: 44px; border: 0; border-radius: 9px; font-size: 15px; font-weight: 600; background: transparent; color: var(--text-2); cursor: pointer; }
  .seg button[aria-selected='true'] { background: var(--accent-btn); color: #fff; font-weight: 700; }
</style>
