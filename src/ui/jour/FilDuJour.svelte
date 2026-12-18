<script lang="ts">
  // Fil du jour (accueil repensé, maquettes A0v2-A1 et A2 du lot 17) : le chemin du jour se lit de haut en bas,
  // l'étape en cours devient le bouton principal. Remplace le Chemin horizontal + le bouton « Vocabulaire ».
  import { CHEMIN_APPRENDRE, type CheminState, type CheminStep } from '../../engine/jour'
  import type { BonusApparition, DuelApparition } from '../../engine/duel'
  import { apparitionSound, playBonus, playDuel, shakeCard } from '../duel/apparition'
  import barzaFiere from '../../assets/cigogne/fiere.svg?url'
  import Leu from '../lei/Leu.svelte'
  import Lettres from '../accueil/Lettres.svelte'
  import { objetIcon } from '../coeurs/store'

  type Cta = { t: string; s: string; go: () => void }
  let { state: cs, step, sub, jour, apprendre, quiz, bonus, duel, fete }: {
    state: CheminState; step: CheminStep; sub: string
    /** Menu de fête (v0.36, C2) : les 3 étapes prennent les couleurs et les mots de la fête. `t`/`s`/`short` : textes des 3 étapes. */
    fete?: { icone: string; vars: string; k: string[]; t: (string | undefined)[]; s: (string | undefined)[]; short: (string | undefined)[] }
    jour: Cta; apprendre: () => void; quiz: () => void
    /** Jeu bonus du jour (lot 19) : apparaît quand les 3 étapes sont finies. `done` : cœur bonus déjà gagné. */
    bonus?: Cta & { done: boolean; ally: string; appear?: BonusApparition}
    /** Mini duel du jour (v0.35) : 5e marche, après le jeu bonus. `appear` : grande apparition du jour, ou petite secousse. */
    duel?: { name: string; sprite: string; defi: string; state: 'dispo' | 'perdu' | 'gagne'; tomorrow?: string; go: () => void; appear?: DuelApparition | 'secousse' }
  } = $props()
  let duelCard = $state<HTMLElement>()
  let duelDot = $state<HTMLElement>()
  let duelBoss = $state<HTMLElement>()
  let duelTitle = $state<HTMLElement>()
  let bonusCard = $state<HTMLElement>()
  let bonusDot = $state<HTMLElement>()
  let bonusAlly = $state<HTMLElement>()
  let played = false
  $effect(() => {
    if (played) return
    if (bonus?.appear && bonusCard && bonusDot) {
      played = true
      void playBonus(bonus.appear, { card: bonusCard, dot: bonusDot, from: bonusDot.closest('ol')?.children[2]?.querySelector('.dot') as HTMLElement | null, ally: bonusAlly }, (k) => void apparitionSound(k))
    } else if (duel?.appear && duelCard && duelDot && duelBoss && duelTitle) {
      played = true
      if (duel.appear === 'secousse') void shakeCard(duelCard)
      else void playDuel(duel.appear, { card: duelCard, dot: duelDot, boss: duelBoss, title: duelTitle }, { boss: duel.defi, barza: barzaFiere, name: duel.name }, (k) => void apparitionSound(k))
    }
  })
  const GLINTS = [[18, -2], [62, 4], [100, -6], [40, 22], [86, 24]]
  const ORDER: CheminStep[] = ['jour', 'apprendre', 'quiz']
  let cur = $derived(step === 'fini' ? 3 : ORDER.indexOf(step))
  let steps = $derived([
    { t: fete?.t[0] ?? jour.t, s: fete?.s[0] ?? jour.s, go: jour.go },
    { t: fete?.t[1] ?? 'Apprendre', s: fete?.s[1] ?? (cs.apprendre >= 1 ? `Conjugaison · ${Math.min(cs.apprendre, CHEMIN_APPRENDRE)}/${CHEMIN_APPRENDRE}` : `Grammaire puis conjugaison · 0/${CHEMIN_APPRENDRE}`), go: apprendre },
    { t: fete?.t[2] ?? 'Quiz mélangé', s: fete?.s[2] ?? '10 questions', go: quiz },
  ])
  // Hors étape en cours : texte court.
  const short = (i: number) => fete?.short[i] ?? (i === 0 ? sub : i === 1 ? 'grammaire + conjugaison' : '10 questions')
</script>

<section class="fil" aria-label="Session du jour" style={fete?.vars}>
  <span class="fil-ligne" aria-hidden="true"></span>
  <span class="label"><span class="fl1"><Lettres t="Session du jour" /></span>{#if cur >= 3}<span class="term gold"><Lettres t=" · terminée" />{#each GLINTS as g, i}<i class="glint" style="left:{g[0]}%;top:{g[1]}px;animation-delay:{i * 0.38}s" aria-hidden="true"></i>{/each}</span>{/if}</span>
  <ol>
    {#each steps as st, i}
      <li class:done={i < cur} class:cur={i === cur} aria-current={i === cur ? 'step' : undefined}>
        <span class="dot" aria-hidden="true">
          {#if i < cur}
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>
          {:else}{i + 1}{/if}
        </span>
        {#if i === cur}
          <button class="cta braise" data-snd="emerveil" class:fete={!!fete} onclick={st.go}>
            <span class="c-txt">{#if fete}<span class="c-k fk">{fete.k[i]}</span>{/if}<span class="c-t">{st.t}</span><span class="c-s">{st.s}</span></span>
            {#if fete}<img class="f-ic" src={fete.icone} alt="" width="40" height="40" />{/if}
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
    {#if cur >= 3 && bonus}
      <li class="cur bonus-li">
        <span class="dot star" aria-hidden="true" bind:this={bonusDot}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1c140c" stroke-width="3.6" stroke-linecap="round" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg>
        </span>
        <button bind:this={bonusCard} class="cta bonus braise" class:fait={bonus.done} class:ferme={bonus.done} disabled={bonus.done} onclick={bonus.go}>
          <span class="c-txt"><span class="c-k">{bonus.done ? 'Bonus du jour · fait' : 'Bonus du jour · nouveau'}</span><span class="c-t">{bonus.t}</span><span class="c-s">{#if bonus.done}<span class="ok">✓ Cœur gagné</span> · prochain jeu demain{:else}{bonus.s}{/if}</span></span>
          <img bind:this={bonusAlly} class="b-ally" src={bonus.ally} alt="" width="46" height="49" />
        </button>
      </li>
    {/if}
    {#if cur >= 3 && duel}
      <li class="cur duel-li">
        <span class="dot duel" aria-hidden="true" bind:this={duelDot}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ff9db0" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M5 5l9 9M19 5l-9 9M7 17l-3 3M17 17l3 3"/></svg>
        </span>
        <button bind:this={duelCard} class="cta duel braise" class:ferme={duel.state === 'gagne'} disabled={duel.state === 'gagne'} onclick={duel.go}>
          <span class="c-txt">
            {#if duel.state === 'gagne'}
              <span class="c-k">Mini duel · fait</span>
              <span class="c-t" bind:this={duelTitle}>{duel.name} est vaincu</span>
              <span class="c-s"><span class="ok">✓ Duel gagné</span> · prochain duel demain</span>
            {:else}
              <span class="c-k">{duel.state === 'perdu' ? 'Mini duel · revanche possible' : 'Mini duel · nouveau'}</span>
              <span class="c-t" bind:this={duelTitle}>{duel.state === 'perdu' ? `${duel.name} t’a eu` : `${duel.name} te défie`}</span>
              <span class="c-s">{duel.state === 'perdu' ? '5 nouvelles questions' : '5 questions · 1 faute permise'}</span>
              <span class="chips"><span class="chip">+XP en jouant</span><span class="chip"><Leu size={14} />15 lei</span></span>
            {/if}
          </span>
          <img bind:this={duelBoss} class="d-boss" class:idle={duel.state !== 'gagne'} src={duel.sprite} alt="" width="84" height="90" />
        </button>
      </li>
    {/if}
  </ol>
</section>

<style>
  .fil { position: relative; display: flex; flex-direction: column; gap: 10px; }
  .fil-ligne { position: absolute; left: 12px; top: 34px; bottom: 16px; width: 3px; background-image: linear-gradient(180deg, var(--ocre) 55%, transparent 0); background-size: 3px 9px; opacity: .55; }
  .label :global(.term) { display: inline-block; position: relative; }
  /* « terminée » en or qui scintille en continu (choix de Léo) ; les lettres héritent du dégradé. */
  .label :global(.term.gold) { background: linear-gradient(100deg, #8a5a0a 0%, #c08a14 28%, #f0c64a 44%, #fff0b0 50%, #f0c64a 56%, #c08a14 72%, #8a5a0a 100%); background-size: 250% 100%;
    -webkit-background-clip: text; background-clip: text; color: transparent; filter: drop-shadow(0 1px 0 rgba(110, 70, 10, .25)); animation: shimmer 2.6s linear infinite; }
  .glint { position: absolute; width: 10px; height: 10px; pointer-events: none; animation: glint 1.9s ease-in-out infinite; }
  .glint::before, .glint::after { content: ''; position: absolute; left: 50%; top: 50%; background: #fff6c8; border-radius: 2px; box-shadow: 0 0 6px #ffd96a; }
  .glint::before { width: 2px; height: 10px; margin: -5px 0 0 -1px; }
  .glint::after { width: 10px; height: 2px; margin: -1px 0 0 -5px; }
  @keyframes glint { 0%, 100% { transform: scale(0) rotate(0); opacity: 0; } 45% { transform: scale(1) rotate(45deg); opacity: 1; } 70% { transform: scale(.4) rotate(90deg); opacity: .4; } }
  :global(.reduce-motion) .glint { animation: none; opacity: 0; }
  @media (prefers-reduced-motion: reduce) { .glint { animation: none; opacity: 0; } }
  .label :global(.term.gold .lt) { background: inherit; -webkit-background-clip: text; background-clip: text; }
  :global(.reduce-motion) .label :global(.term.gold) { animation: none; background-position: 50% 0; }
  @keyframes shimmer { from { background-position: 120% 0; } to { background-position: -130% 0; } }
  @media (prefers-reduced-motion: reduce) { .label :global(.term.gold) { animation: none; background-position: 50% 0; } }
  .label { padding-left: 40px; font-size: 22px; line-height: 1.15; font-weight: 700; color: var(--text); font-family: var(--font-title); }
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
  .cta { position: relative; flex: 1; min-width: 0; display: flex; align-items: center; gap: 12px; text-align: left; background: var(--accent-btn); color: #fff; border: 0; border-radius: 28px;
    padding: 16px 22px 16px 22px; box-shadow: none; cursor: pointer; font: inherit; -webkit-tap-highlight-color: transparent; touch-action: manipulation; }
  /* Menu de fête (v0.36) : couleurs de la fête, frise brodée en bas, icône pixel. */
  .cta.fete { background: var(--fc1, var(--accent-btn)); box-shadow: none; overflow: hidden; padding-bottom: 22px; }
  .cta.fete::after { content: ''; position: absolute; left: 0; right: 0; bottom: 0; height: 6px; pointer-events: none;
    background: conic-gradient(var(--fc2) 25%, var(--fc3) 0 50%, var(--fc2) 0 75%, var(--fc3) 0) 0 0 / 6px 6px; }
  .c-k.fk { color: var(--fc3, #ffe7a8); font-size: 12px; font-weight: 700; letter-spacing: .02em; }
  .f-ic { image-rendering: pixelated; flex: none; filter: drop-shadow(0 2px 0 rgba(0,0,0,.35)); }
  .cta.soft:active, .cta.bonus:active { box-shadow: none; }
  .cta.soft { background: var(--surface); color: var(--text); border: 0; box-shadow: none; padding: 12px 14px 12px 16px; }
  .c-txt { flex: 1; display: flex; flex-direction: column; gap: 3px; min-width: 0; }
  .c-t { font-family: var(--font-title); font-size: 22px; font-weight: 700; line-height: 1.15; }
  .soft .c-t { font-family: var(--font-text); font-size: 15px; font-weight: 600; }
  .c-s { font-size: 14px; font-weight: 600; opacity: .88; }
  .soft .c-s { font-size: 13px; font-weight: 400; color: var(--text-2); opacity: 1; }
  /* Jeu bonus (lot 19) : violet, distinct du rouge du fil et du vert vigne du Jeu du jour ; réagit au toucher (Braise). */
  .dot.star { background: #B48CE6; border-color: #B48CE6; color: #1c140c; box-shadow: 0 0 0 6px rgba(180,140,230,.22), 0 0 18px rgba(180,140,230,.55); font-size: 13px; }
  .bonus-li { animation: eclot .6s cubic-bezier(.3, 1.5, .5, 1); }
  .cta.bonus { position: relative; overflow: hidden; background: linear-gradient(135deg, #5B3F80, #3A2752); border: 0; box-shadow: none; }
  .cta.bonus.fait { background: #271D33; box-shadow: none; }
  .c-k { font-size: 13px; font-weight: 700; color: #E3CCF7; }
  .b-ally { image-rendering: pixelated; position: relative; }
  @keyframes sweep { 0%, 70% { left: -40px; } 100% { left: 110%; } }
  @keyframes eclot { 0% { opacity: 0; transform: translateY(14px) scale(.96); } 100% { opacity: 1; transform: none; } }
  /* Mini duel (v0.35) : « Fer du Zmeu », noir et rubis (VALIDÉ le 2026-12-17), boss en grand qui dépasse de la carte. */
  .dot.duel { background: #1d0b10; border: 2px solid #d63456; box-shadow: 0 0 0 6px rgba(214,52,86,.22), 0 0 16px rgba(214,52,86,.4); }
  .cta.duel { overflow: visible; min-height: 108px; padding-right: 96px; background: linear-gradient(135deg, #3a1420, #1d0b10); border: 1px solid rgba(214,52,86,.45);
    box-shadow: none; }
  .cta.duel .c-k { color: #ff9db0; }
  .d-boss { position: absolute; right: 6px; bottom: 6px; image-rendering: pixelated; filter: drop-shadow(0 4px 0 rgba(0,0,0,.35)); }
  .d-boss.idle { animation: bob 2.4s ease-in-out infinite; }
  @keyframes bob { 50% { transform: translateY(-4px); } }
  .chips { display: flex; gap: 6px; margin-top: 6px; flex-wrap: wrap; }
  .chip { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; font-weight: 700; background: rgba(0,0,0,.3); border-radius: 999px; padding: 3px 9px; }
  .cta.duel.ferme { min-height: 0; }
  .cta.duel.ferme .d-boss { width: 62px; height: auto; }
  @media (prefers-reduced-motion: reduce) { .bonus-li, .d-boss.idle { animation: none; } }
  :global(.reduce-motion) .d-boss.idle { animation: none; }
  :global(.reduce-motion) .bonus-li { animation: none; }
</style>
