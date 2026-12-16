<script lang="ts">
  // Accueil : Barza au coin du feu (scène pixel art, VALIDÉE : noyer et vignes, rendu « profondeur »),
  // bulle de dialogue sobre dessous, puis jauge d'XP « fine et lumineuse » (corail, ocre doré à l'objectif).
  // La scène suit l'heure du téléphone (jour, crépuscule du matin, crépuscule du soir, nuit) ; une seule est chargée.
  import { onMount } from 'svelte'
  import { momentAt, type Moment } from '../../engine/moment'
  import { lookLive } from '../look'
  import './feu.css'

  let { today, goal, reached, bubble, streakText }: { today: number; goal: number; reached: boolean; bubble: string[]; streakText: string } = $props()

  const loaders = import.meta.glob<string>('./scenes/*.svg', { query: '?raw', import: 'default' })
  const LABELS: Record<Moment, string> = { jour: 'en plein jour', aube: 'au crépuscule du matin', soir: 'au crépuscule du soir', nuit: 'de nuit' }

  function current(): Moment {
    // Aperçu en développement : ?m=jour|aube|soir|nuit
    if (import.meta.env.DEV) {
      const m = new URLSearchParams(location.search).get('m')
      if (m === 'jour' || m === 'aube' || m === 'soir' || m === 'nuit') return m
    }
    return momentAt()
  }

  let moment = $state<Moment>(current())
  let svg = $state('')
  let seq = 0

  async function load(m: Moment) {
    const n = ++seq
    const s = await loaders[`./scenes/${m}.svg`]?.()
    if (n === seq && s) svg = s
  }
  $effect(() => { void load(moment) })
  onMount(() => {
    const t = setInterval(() => { moment = current() }, 60_000)
    return () => clearInterval(t)
  })

  let pct = $derived(Math.max(0, Math.min(100, goal > 0 ? (today / goal) * 100 : 0)))
  let done = $derived(reached || (goal > 0 && today >= goal))
</script>

<div class="feu" role="group" aria-label="Barza assise près du feu, {LABELS[moment]}">
  <div class="scn" aria-hidden="true">{@html svg}</div>
  <div class="rpg" class:bulle-papier={$lookLive.bulle === 'papier'} class:bulle-brodee={$lookLive.bulle === 'brodee'} class:bulle-bois={$lookLive.bulle === 'bois'}>
    <span class="nom">Barza</span>
    <p><b lang="ro">{bubble[0]}</b> {bubble[1]}</p>
  </div>
  <div class="xpbox" class:done style="--p:{pct}%">
    <div class="top">
      <div class="num"><b>{Math.round(today)}</b><span>/ {goal} XP</span></div>
      {#if done}<span class="chip">Objectif atteint ✓</span>{/if}
    </div>
    <div class="trk" role="progressbar" aria-valuemin="0" aria-valuemax={goal} aria-valuenow={Math.round(today)} aria-label="XP du jour"><div class="gf"></div></div>
    <div class="foot">{done ? 'Tes prochains succès comptent quand même dans ta progression.' : streakText}</div>
  </div>
</div>

<style>
  .feu { display: flex; flex-direction: column; padding: 2px 0 4px; }
  /* Réserve la hauteur pendant le chargement de la scène (pas de saut de page). */
  .scn { line-height: 0; border-radius: 10px; overflow: hidden; aspect-ratio: 120 / 84; background: var(--surface); }
  .scn :global(svg.sc) { width: 100%; height: auto; display: block; image-rendering: pixelated; }
  .rpg { position: relative; margin: 18px 8px 0; padding: 11px 14px; background: var(--surface); color: var(--text); font: 400 13px/1.45 var(--font-title);
    box-shadow: 0 -2px 0 var(--line), 0 2px 0 var(--line), -2px 0 0 var(--line), 2px 0 0 var(--line); }
  .nom { display: block; font: 600 10px/1 var(--font-text); letter-spacing: .12em; text-transform: uppercase; color: var(--text-2); margin-bottom: 5px; }
  .rpg p { margin: 0; }
  .rpg b { font-weight: 800; }
  /* Plus d'air entre la bulle et les XP (demande de Léo). */
  .xpbox { margin: 36px 4px 2px; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 10px; min-height: 30px; }
  .num b { font: 700 28px/1 var(--font-title); letter-spacing: -.02em; color: var(--text); }
  .num span { font: 600 12px var(--font-text); color: var(--text-2); margin-left: 6px; }
  .chip { font: 700 11px var(--font-text); color: #ffe2b0; background: #e9b87222; border: 1px solid #e9b87255; border-radius: 999px; padding: 4px 9px; }
  .trk { position: relative; height: 12px; border-radius: 999px; background: #ffffff0d; box-shadow: inset 0 0 0 1px #ffffff12; }
  .gf { position: absolute; left: 0; top: 0; bottom: 0; width: var(--p); border-radius: 999px; overflow: hidden; background: linear-gradient(90deg, #c4402f, #ef6a5c 65%, #ff9d7e); box-shadow: 0 0 16px #ef6a5c77; transition: width .9s cubic-bezier(.2, .8, .2, 1); }
  .gf::before { content: ''; position: absolute; left: 6px; right: 6px; top: 2px; height: 2px; border-radius: 2px; background: #ffffff55; }
  .gf::after { content: ''; position: absolute; top: 0; bottom: 0; width: 40px; left: -50px; background: linear-gradient(100deg, transparent, #ffffff55, transparent); animation: gsheen 3.2s ease-in-out infinite 1s; }
  .done .gf { background: linear-gradient(90deg, #c98d3a, #e9b872 60%, #ffdd9a); box-shadow: 0 0 18px #e9b87299; }
  .foot { font: 500 11px var(--font-text); color: var(--text-2); margin-top: 9px; }
  @keyframes gsheen { 0%, 40% { left: -50px; } 80%, 100% { left: 110%; } }
  :global(:root.reduce-motion) .gf::after { display: none; }
  @media (prefers-reduced-motion: reduce) { .gf { transition: none; } .gf::after { animation: none; display: none; } }
</style>
