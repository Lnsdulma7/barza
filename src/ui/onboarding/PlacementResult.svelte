<script lang="ts">
  // O5 : résultat du test de positionnement.
  import './onboarding.css'
  import Cigogne from '../Cigogne.svelte'
  import type { PlacementResult } from '../../engine/placement'

  let { result, dots, onNext, onSkip }: { result: PlacementResult; dots: number | null; onNext: () => void; onSkip: () => void } =
    $props()

  // Position sur l'échelle B1 palier 1 → C1 (7 crans).
  const LADDER = ['B1 · palier 1', 'B1 · palier 2', 'B1 · palier 3', 'B2 · palier 1', 'B2 · palier 2', 'B2 · palier 3', 'C1']
  let pos = $derived(Math.max(0, LADDER.indexOf(result.label)))
</script>

<div class="ob">
  <div class="ob-top">
    {#if dots !== null}
      <div class="ob-dots" role="img" aria-label="Étape {dots + 1} sur 6">
        {#each Array(6) as _, i}<span class:on={i <= dots} class:cur={i === dots}></span>{/each}
      </div>
      <button class="ob-skip" onclick={onSkip}>Passer</button>
    {:else}
      <span></span>
    {/if}
  </div>

  <div class="hero">
    <Cigogne humeur="fiere" taille={110} />
    <div class="lv">
      <span class="ob-kicker">Ton niveau estimé</span>
      <span class="label">{result.label}</span>
      <span class="muted small">{result.correct} bonne{result.correct > 1 ? 's' : ''} réponse{result.correct > 1 ? 's' : ''} sur {result.total}</span>
    </div>
  </div>

  <div class="ladder" role="img" aria-label="Position sur l'échelle de B1 à C1 : {result.label}">
    {#each LADDER as l, i}<div class:on={i <= pos} title={l}></div>{/each}
  </div>
  <div class="ends muted"><span>B1</span><span>B2</span><span>C1</span></div>

  {#if result.strengths.length}
    <div class="list">
      <span class="h">Points forts</span>
      {#each result.strengths as s}<span class="it"><span class="dot good" aria-hidden="true"></span>{s}</span>{/each}
    </div>
  {/if}
  {#if result.weaknesses.length}
    <div class="list">
      <span class="h">À travailler</span>
      {#each result.weaknesses as s}<span class="it"><span class="dot work" aria-hidden="true"></span>{s}</span>{/each}
    </div>
  {/if}
  {#if result.skippedBlocks.includes('ecoute')}
    <p class="muted small">Bloc écoute non compté (pas de voix roumaine).</p>
  {/if}

  <div class="ob-box next">
    <span class="h">Et ensuite</span>
    <span class="muted small">Ton niveau est gardé dans ton profil. Tes points à travailler passeront en premier quand les leçons de grammaire et de conjugaison arriveront (phase 3). Tu peux refaire le test quand tu veux depuis le Profil.</span>
  </div>

  <div class="ob-fill"></div>
  <div class="ob-cta"><button class="btn block" onclick={onNext}>Continuer</button></div>
</div>

<style>
  .hero { display: flex; align-items: center; gap: 16px; padding-top: 20px; }
  .lv { display: flex; flex-direction: column; gap: 4px; }
  .label { font-family: var(--font-title); font-size: 30px; font-weight: 700; line-height: 1.1; }
  .small { font-size: 14px; }
  .ladder { display: flex; gap: 4px; margin-top: 18px; }
  .ladder div { flex: 1; height: 10px; border-radius: 999px; background: var(--surface-2); }
  .ladder div.on { background: var(--ocre); }
  .ends { display: flex; justify-content: space-between; font-size: 12px; padding: 4px 2px 0; }
  .list { display: flex; flex-direction: column; gap: 8px; padding-top: 18px; }
  .h { font-size: 13px; font-weight: 700; letter-spacing: .04em; text-transform: uppercase; color: var(--text-2); }
  .it { display: flex; align-items: center; gap: 10px; font-size: 15px; }
  .dot { width: 10px; height: 10px; flex: none; border-radius: 999px; }
  .dot.good { background: var(--ocre); }
  .dot.work { background: var(--accent); }
  .next { display: flex; flex-direction: column; gap: 6px; margin-top: 18px; }
</style>
