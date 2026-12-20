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
  let { state: cs, step, jour, apprendre, quiz, bonus, duel, fete }: {
    state: CheminState; step: CheminStep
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
      void playBonus(bonus.appear, { card: bonusCard, dot: bonusDot, from: null, ally: bonusAlly }, (k) => void apparitionSound(k))
    } else if (duel?.appear && duelCard && duelDot && duelBoss && duelTitle) {
      played = true
      if (duel.appear === 'secousse') void shakeCard(duelCard)
      else void playDuel(duel.appear, { card: duelCard, dot: duelDot, boss: duelBoss, title: duelTitle }, { boss: duel.defi, barza: barzaFiere, name: duel.name }, (k) => void apparitionSound(k))
    }
  })
  const GLINTS = [[18, -2], [62, 4], [100, -6], [40, 22], [86, 24]]
  const ORDER: CheminStep[] = ['jour', 'apprendre', 'quiz']
  let cur = $derived(step === 'fini' ? 3 : ORDER.indexOf(step))
  // Wording validé le 2026-12-20 (W1) : des noms de matière, universels ; le temps est celui de TOUTE la session.
  const TITRES = ['Vocabulaire', 'Grammaire et conjugaison', 'Synthèse']
  let steps = $derived([
    { t: fete?.t[0] ?? TITRES[0], s: fete?.s[0] ?? jour.s, go: jour.go },
    { t: fete?.t[1] ?? TITRES[1], s: fete?.s[1] ?? `${Math.min(cs.apprendre, CHEMIN_APPRENDRE)} sur ${CHEMIN_APPRENDRE} leçons faites`, go: apprendre },
    { t: fete?.t[2] ?? TITRES[2], s: fete?.s[2] ?? '10 questions sur les notions du jour', go: quiz },
  ])
  // Jauge en 3 traits lumineux : un trait par étape ; l'étape en cours se remplit avec les leçons faites (au moins un éclat).
  let fill = $derived([0, 1, 2].map((i) => (i < cur ? 100 : i === cur ? (i === 1 ? Math.max(14, Math.round((100 * Math.min(cs.apprendre, CHEMIN_APPRENDRE)) / CHEMIN_APPRENDRE)) : 14) : 0)))
  let fini = $derived(cur >= 3)
</script>

<section class="fil" aria-label="Session du jour" style={fete?.vars}>
  <ol>
    <li class="cur sess-li">
      <div class="sess" class:fini class:fete={!!fete}>
        {#snippet corps()}
          <span class="label"><span class="fl1"><Lettres t="Session du jour" /></span>{#if fini}<span class="term gold"><Lettres t=" · terminée" />{#each GLINTS as g, i}<i class="glint" style="left:{g[0]}%;top:{g[1]}px;animation-delay:{i * 0.38}s" aria-hidden="true"></i>{/each}</span>{:else}<span class="tm"> · ≈ 9 min</span>{/if}</span>
          <span class="gauge" aria-hidden="true">{#each fill as f}<span><i class:cur={f > 0 && f < 100} style="width:{f}%"></i></span>{/each}</span>
          {#if fini}
            <span class="c-t">Session accomplie</span>
            <span class="c-s">{bonus && !bonus.done ? 'Un jeu bonus t’attend juste en dessous.' : 'À demain pour la suite.'}</span>
          {:else}
            {#if fete}<span class="c-k fk">{fete.k[cur]}</span>{/if}
            <span class="c-t">{steps[cur].t}</span>
            <span class="c-s">{steps[cur].s}</span>
          {/if}
          <span class="chips3" aria-hidden="true">{#each TITRES as t, i}<span class:on={i === cur} class:ok={i < cur || fini}>{i < cur || fini ? '✓ ' : ''}{t === 'Grammaire et conjugaison' ? 'Grammaire' : t}</span>{/each}</span>
        {/snippet}
        {#if fini}
          <div class="cta fin">{@render corps()}</div>
        {:else}
          <button class="cta braise" data-snd="emerveil" onclick={steps[cur].go} aria-label="{steps[cur].t} : {steps[cur].s}. Étape {cur + 1} sur 3.">
            {@render corps()}
            {#if fete}<img class="f-ic" src={fete.icone} alt="" width="40" height="40" />{/if}
            <span class="go" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
          </button>
        {/if}
      </div>
    </li>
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
  .label :global(.term) { display: inline-block; position: relative; }
  /* « terminée » en or qui scintille en continu (choix de Léo). Couleur pleine : le dégradé en background-clip:text sur des lettres
     inline-block rendait le mot invisible sur Android (v0.57). Le scintillement passe par la luminosité et une lueur. */
  .label :global(.term.gold) { color: #c98a0e; text-shadow: 0 1px 0 rgba(110, 70, 10, .35), 0 0 10px rgba(240, 198, 74, .45); animation: shimmer 2.2s ease-in-out infinite; }
  .glint { position: absolute; width: 10px; height: 10px; pointer-events: none; animation: glint 1.9s ease-in-out infinite; }
  .glint::before, .glint::after { content: ''; position: absolute; left: 50%; top: 50%; background: #fff6c8; border-radius: 2px; box-shadow: 0 0 6px #ffd96a; }
  .glint::before { width: 2px; height: 10px; margin: -5px 0 0 -1px; }
  .glint::after { width: 10px; height: 2px; margin: -1px 0 0 -5px; }
  @keyframes glint { 0%, 100% { transform: scale(0) rotate(0); opacity: 0; } 45% { transform: scale(1) rotate(45deg); opacity: 1; } 70% { transform: scale(.4) rotate(90deg); opacity: .4; } }
  :global(.reduce-motion) .glint { animation: none; opacity: 0; }
  @media (prefers-reduced-motion: reduce) { .glint { animation: none; opacity: 0; } }
  :global(.reduce-motion) .label :global(.term.gold) { animation: none; }
  @keyframes shimmer { 0%, 100% { filter: brightness(1); } 50% { filter: brightness(1.28) saturate(1.1); } }
  @media (prefers-reduced-motion: reduce) { .label :global(.term.gold) { animation: none; } }
  .label { font-size: 13px; line-height: 1.2; font-weight: 800; letter-spacing: .06em; text-transform: uppercase; color: #ffd9d3; }
  .label .tm { font-weight: 700; opacity: .9; }
  /* Carte « Session du jour » (accueil Storklang, VALIDÉE le 2026-12-20) : un seul bloc, jauge à 3 traits lumineux, étapes en puces. */
  .sess-li { display: block; min-height: 0; }
  .sess .cta { display: flex; flex-direction: column; align-items: stretch; gap: 4px; width: 100%; padding: 16px 18px 16px; border-radius: 22px; background: var(--accent-btn); color: #fff; box-shadow: 0 4px 0 color-mix(in srgb, var(--accent-btn) 70%, #000); text-align: left; position: relative; }
  .sess .cta:active { box-shadow: none; transform: translateY(3px); }
  .sess.fete .cta { background: var(--fc1, var(--accent-btn)); box-shadow: 0 4px 0 var(--fc1d, rgba(0,0,0,.3)); }
  .sess.fini .cta { background: #3f7a45; box-shadow: 0 4px 0 #2c5b30; transform: none; }
  .sess.fini .label { color: #d6f0d0; }
  .sess .c-t { font-size: 23px; padding-right: 56px; margin-top: 4px; }
  .sess .c-s { padding-right: 56px; }
  .sess .go { position: absolute; right: 16px; top: 16px; width: 44px; height: 44px; border-radius: 999px; background: #fff; color: var(--accent-btn); display: grid; place-items: center; }
  .sess.fete .go { color: var(--fc1, var(--accent-btn)); }
  .sess .f-ic { position: absolute; right: 18px; bottom: 56px; }
  .gauge { display: flex; gap: 6px; margin: 8px 0 2px; padding-right: 56px; }
  .gauge > span { flex: 1; height: 9px; border-radius: 999px; background: rgba(255,255,255,.22); overflow: hidden; position: relative; }
  .gauge i { position: absolute; inset: 0 auto 0 0; border-radius: 999px; background: linear-gradient(90deg, #ffb347, #ffd66b 60%, #fff4c2); box-shadow: 0 0 10px #ffcf5c, 0 0 18px rgba(255,155,61,.6); }
  .gauge i.cur { background: linear-gradient(90deg, #ff8a3a, #ffc24d, #fff1b0); animation: lueur 1.8s ease-in-out infinite; }
  @keyframes lueur { 50% { filter: brightness(1.25); } }
  :global(.reduce-motion) .gauge i.cur { animation: none; }
  @media (prefers-reduced-motion: reduce) { .gauge i.cur { animation: none; } }
  .chips3 { display: flex; gap: 6px; margin-top: 12px; }
  .chips3 > span { flex: 1; text-align: center; white-space: nowrap; font-size: 12px; font-weight: 700; background: rgba(255,255,255,.18); border-radius: 10px; padding: 7px 4px; }
  .chips3 > span.on { background: #fff; color: var(--accent-btn); }
  .sess.fete .chips3 > span.on { color: var(--fc1, var(--accent-btn)); }
  .chips3 > span.ok { opacity: .85; }
  .sess.fini .chips3 > span.on { background: rgba(255,255,255,.18); color: inherit; }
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
  /* Menu de fête (v0.36) : couleurs de la fête, icône pixel. */
  .cta.fete { background: var(--fc1, var(--accent-btn)); box-shadow: none; overflow: hidden; padding-bottom: 22px; }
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
