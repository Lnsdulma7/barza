<script lang="ts">
  // Fil du jour (accueil repensé, maquettes A0v2-A1 et A2 du lot 17) : le chemin du jour se lit de haut en bas,
  // l'étape en cours devient le bouton principal. Remplace le Chemin horizontal + le bouton « Session du jour ».
  import { CHEMIN_APPRENDRE, type CheminState, type CheminStep } from '../../engine/jour'

  type Cta = { t: string; s: string; go: () => void }
  let { state, step, sub, jour, apprendre, quiz, fini }: {
    state: CheminState; step: CheminStep; sub: string
    jour: Cta; apprendre: () => void; quiz: () => void; fini: Cta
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
          </button>
        {:else}
          <button class="row" onclick={st.go}>
            {#if i < cur}<span class="r-t done-t">{st.t}</span><span class="vh"> (fait)</span>
            {:else}<span class="r-t">{st.t}</span><span class="r-s">{` · ${short(i)}`}</span>{/if}
          </button>
        {/if}
      </li>
    {/each}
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
  .label { padding-left: 40px; font-size: 12px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--text-2); }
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
  .cta { flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: 16px;
    padding: 16px 18px 16px 20px; box-shadow: 0 4px 0 rgba(0,0,0,.35); cursor: pointer; font: inherit; }
  .cta:active { transform: translateY(1px); }
  .cta.soft { background: var(--surface); color: var(--text); border: 1px solid var(--line); box-shadow: none; padding: 12px 14px 12px 16px; }
  .c-txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .c-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; line-height: 1.15; }
  .soft .c-t { font-family: var(--font-text); font-size: 15px; font-weight: 600; }
  .c-s { font-size: 14px; font-weight: 600; opacity: .88; }
  .soft .c-s { font-size: 13px; font-weight: 400; color: var(--text-2); opacity: 1; }
</style>
