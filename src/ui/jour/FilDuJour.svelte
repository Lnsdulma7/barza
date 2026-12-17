<script lang="ts">
  // Fil du jour (accueil repensé, maquettes A0v2-A1 et A2 du lot 17) : le chemin du jour se lit de haut en bas,
  // l'étape en cours devient le bouton principal. Remplace le Chemin horizontal + le bouton « Session du jour ».
  import { CHEMIN_APPRENDRE, type CheminState, type CheminStep } from '../../engine/jour'

  type Cta = { t: string; s: string; go: () => void }
  let { state, step, sub, jour, apprendre, quiz, fini, bonus }: {
    state: CheminState; step: CheminStep; sub: string
    jour: Cta; apprendre: () => void; quiz: () => void; fini: Cta
    /** Jeu bonus du jour (lot 19) : apparaît quand les 3 étapes sont finies. `done` : cœur bonus déjà gagné. */
    bonus?: Cta & { done: boolean; ally: string }
  } = $props()
  const ORDER: CheminStep[] = ['jour', 'apprendre', 'quiz']
  let cur = $derived(step === 'fini' ? 3 : ORDER.indexOf(step))
  let steps = $derived([
    { t: jour.t, s: jour.s, go: jour.go },
    { t: 'Apprendre', s: state.apprendre >= 1 ? `Conjugaison · ${Math.min(state.apprendre, CHEMIN_APPRENDRE)}/${CHEMIN_APPRENDRE}` : `Grammaire puis conjugaison · 0/${CHEMIN_APPRENDRE}`, go: apprendre },
    { t: 'Quiz mélangé', s: '10 questions', go: quiz },
  ])
  // Hors étape en cours : texte court.
  const short = (i: number) => (i === 0 ? sub : i === 1 ? 'grammaire + conjugaison' : '10 questions')
</script>

<section class="fil" aria-label="Aujourd’hui">
  <span class="fil-ligne" aria-hidden="true"></span>
  <span class="label">{cur >= 3 ? 'Aujourd’hui · terminé' : 'Aujourd’hui'}</span>
  <ol>
    {#each steps as st, i}
      <li class:done={i < cur} class:cur={i === cur} aria-current={i === cur ? 'step' : undefined}>
        <span class="dot" aria-hidden="true">
          {#if i < cur}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>
          {:else}{i + 1}{/if}
        </span>
        {#if i === cur}
          <button class="cta" onclick={st.go}>
            <span class="c-txt"><span class="c-t">{st.t}</span><span class="c-s">{st.s}</span></span>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>
            <span class="reflet" aria-hidden="true"></span>
          </button>
        {:else}
          <button class="row" onclick={st.go}>
            {#if i < cur}<span class="r-t done-t">{st.t}</span><span class="vh"> (fait)</span>
            {:else}<span class="r-t">{st.t}</span><span class="r-s">{` · ${short(i)}`}</span>{/if}
          </button>
        {/if}
      </li>
    {/each}
    {#if cur >= 3 && bonus}
      <li class="cur bonus-li">
        <span class="dot star" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>
        </span>
        <button class="cta bonus" class:fait={bonus.done} onclick={bonus.go}>
          <span class="c-txt"><span class="c-k">{bonus.done ? 'Bonus du jour · fait' : 'Bonus du jour · nouveau'}</span><span class="c-t">{bonus.t}</span><span class="c-s">{bonus.s}</span></span>
          <img class="b-ally" src={bonus.ally} alt="" width="46" height="49" />
          <span class="shine" aria-hidden="true"></span>
        </button>
      </li>
    {/if}
    {#if cur >= 3}
      <li class="cur">
        <span class="dot fin" aria-hidden="true">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--ocre)" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>
        </span>
        <button class="cta soft" onclick={fini.go}>
          <span class="c-txt"><span class="c-t">{fini.t}</span><span class="c-s">{fini.s}</span></span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>
        </button>
      </li>
    {/if}
  </ol>
</section>

<style>
  .fil { position: relative; display: flex; flex-direction: column; gap: 10px; }
  .fil-ligne { position: absolute; left: 12px; top: 34px; bottom: 16px; width: 3px; background-image: linear-gradient(180deg, var(--ocre) 55%, transparent 0); background-size: 3px 9px; opacity: .55; }
  .label { padding-left: 40px; font-size: 17px; font-weight: 700; color: var(--text); }
  ol { margin: 0; padding: 0; list-style: none; display: flex; flex-direction: column; gap: 10px; }
  li { position: relative; display: flex; align-items: center; gap: 14px; min-height: 36px; }
  .dot { width: 26px; height: 26px; flex: none; box-sizing: border-box; border-radius: 999px; display: grid; place-items: center; font-size: 12px; font-weight: 700;
    background: var(--bg); border: 2px solid var(--line); color: var(--text-2); position: relative; z-index: 1; }
  .done .dot { background: var(--ocre); border-color: var(--ocre); }
  .cur .dot { border: 3px solid var(--accent); color: var(--accent); box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 18%, transparent); }
  .cur .dot.fin { border-color: var(--ocre); box-shadow: none; }
  .row { flex: 1; min-height: 36px; text-align: left; background: none; border: 0; padding: 0; color: var(--text-2); font: inherit; font-size: 14px; cursor: pointer; }
  .r-t { color: var(--text); font-weight: 600; }
  .vh { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
  .r-t.done-t { color: var(--text-2); font-weight: 500; text-decoration: line-through; text-decoration-color: var(--ocre); }
  .cta { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: 18px;
    padding: 16px 18px 16px 20px; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 4px 0 color-mix(in srgb, var(--accent-btn) 62%, #000); cursor: pointer; font: inherit; }
  .cta:active { transform: translateY(3px); box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 1px 0 color-mix(in srgb, var(--accent-btn) 62%, #000); }
  /* Reflet d'appel à l'action : 3 passages à chaque arrivée sur l'accueil (le composant est recréé à chaque retour). */
  .reflet { position: absolute; inset: 0; border-radius: 18px; overflow: hidden; pointer-events: none; }
  .reflet::after { content: ''; position: absolute; top: 0; bottom: 0; width: 70px; left: -90px; background: linear-gradient(100deg, transparent, rgba(255,255,255,.45), transparent); animation: cta-reflet 1.6s ease-in-out .5s 3; }
  @keyframes cta-reflet { 0% { left: -90px; } 60%, 100% { left: 110%; } }
  :global(.reduce-motion) .reflet { display: none; }
  @media (prefers-reduced-motion: reduce) { .reflet { display: none; } }
  .cta.soft:active, .cta.bonus:active { box-shadow: none; }
  .cta.soft { background: var(--surface); color: var(--text); border: 0; box-shadow: none; padding: 12px 14px 12px 16px; }
  .c-txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .c-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; line-height: 1.15; }
  .soft .c-t { font-family: var(--font-text); font-size: 15px; font-weight: 600; }
  .c-s { font-size: 14px; font-weight: 600; opacity: .88; }
  .soft .c-s { font-size: 13px; font-weight: 400; color: var(--text-2); opacity: 1; }
  /* Jeu bonus (lot 19) : violet, distinct du rouge du fil et du vert vigne du Jeu du jour ; reflet qui balaie le bouton. */
  .dot.star { background: #B48CE6; border-color: #B48CE6; color: #1c140c; box-shadow: 0 0 0 6px rgba(180,140,230,.22), 0 0 18px rgba(180,140,230,.55); font-size: 13px; }
  .bonus-li { animation: eclot .6s cubic-bezier(.3, 1.5, .5, 1); }
  .cta.bonus { position: relative; overflow: hidden; background: linear-gradient(135deg, #5B3F80, #3A2752); border: 0; box-shadow: inset 0 1px 0 rgba(255,255,255,.18), 0 4px 0 #2a1c3d, 0 0 24px rgba(180,140,230,.35); }
  .cta.bonus.fait { background: #271D33; box-shadow: none; }
  .c-k { font-size: 13px; font-weight: 700; color: #E3CCF7; }
  .b-ally { image-rendering: pixelated; position: relative; }
  .shine { position: absolute; top: -20px; bottom: -20px; left: -40px; width: 34px; background: linear-gradient(90deg, transparent, rgba(255,255,255,.4), transparent); transform: skewX(-22deg); animation: sweep 4s 1s 3; pointer-events: none; }
  .fait .shine { display: none; }
  @keyframes sweep { 0%, 70% { left: -40px; } 100% { left: 110%; } }
  @keyframes eclot { 0% { opacity: 0; transform: translateY(14px) scale(.96); } 100% { opacity: 1; transform: none; } }
  @media (prefers-reduced-motion: reduce) { .shine, .bonus-li { animation: none; } }
  :global(.reduce-motion) .shine, :global(.reduce-motion) .bonus-li { animation: none; }
</style>
