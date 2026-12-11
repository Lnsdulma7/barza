<script lang="ts">
  // Chemin du jour (maquettes G1-G4) : session du jour → 2 leçons ou conjugaisons → quiz mélangé.
  import { CHEMIN_APPRENDRE, type CheminState, type CheminStep } from '../../engine/jour'

  let { state, step, sub }: { state: CheminState; step: CheminStep; sub: string } = $props()
  const ORDER: CheminStep[] = ['jour', 'apprendre', 'quiz']
  let cur = $derived(step === 'fini' ? 3 : ORDER.indexOf(step))
  let steps = $derived([
    { t: 'Session du jour', s: sub, href: '#/accueil/jour' },
    { t: 'Apprendre', s: `Leçon ou conjugaison · ${Math.min(state.apprendre, CHEMIN_APPRENDRE)}/${CHEMIN_APPRENDRE}`, href: '#/apprendre' },
    { t: 'Quiz mélangé', s: state.quiz ? 'Fait' : '10 questions', href: '#/reviser/quiz' },
  ])
</script>

<div class="card chemin">
  <span class="label">{cur >= 3 ? 'Chemin du jour terminé' : 'Chemin du jour'}</span>
  <ol class="nodes">
    <span class="fil" aria-hidden="true"></span>
    <span class="fil done" aria-hidden="true" style:width="calc({Math.min(cur, 2) * 50}% * .668)"></span>
    {#each steps as st, i}
      <li class="node" class:done={i < cur} class:cur={i === cur} aria-current={i === cur ? 'step' : undefined}>
        <a href={st.href}>
          <span class="dot">
            {#if i < cur}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>
            {:else}{i + 1}{/if}
          </span>
          <span class="t">{st.t}{i < cur ? ' (fait)' : ''}</span>
          {#if i === cur}<span class="s">{st.s}</span>{/if}
        </a>
      </li>
    {/each}
  </ol>
</div>

<style>
  .chemin { padding: 10px 8px 10px; }
  .label { display: block; padding: 0 8px 8px; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
  .nodes { position: relative; display: flex; margin: 0; padding: 0; list-style: none; }
  .fil { position: absolute; left: 16.6%; right: 16.6%; top: 14px; height: 3px; background-image: linear-gradient(90deg, var(--line) 60%, transparent 0); background-size: 8px 3px; }
  .fil.done { right: auto; background-image: linear-gradient(90deg, var(--ocre) 60%, transparent 0); }
  .node { flex: 1; min-width: 0; position: relative; z-index: 1; }
  .node a { display: flex; flex-direction: column; align-items: center; gap: 5px; text-align: center; color: inherit; text-decoration: none; }
  .dot { width: 30px; height: 30px; border-radius: 999px; box-sizing: border-box; display: grid; place-items: center; font-size: 13px; font-weight: 700;
    background: var(--surface-2); border: 2px solid var(--line); color: var(--text-2); }
  .done .dot { background: var(--ocre); border-color: var(--ocre); }
  .cur .dot { background: var(--bg); border: 3px solid var(--accent); color: var(--accent); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 18%, transparent); }
  .t { font-size: 13px; font-weight: 700; line-height: 1.2; color: var(--text-2); }
  .cur .t { color: var(--text); }
  .s { font-size: 11.5px; line-height: 1.25; color: var(--text-2); opacity: .8; }
  .done .t, .done .s { opacity: .75; }
</style>
