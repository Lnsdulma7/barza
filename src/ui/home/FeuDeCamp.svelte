<script lang="ts">
  // Accueil : Barza au coin du feu. Depuis la v0.56 : scène épurée (choix de Léo du 2026-12-19) : Barza, le feu et l'astre,
  // sans décor, posés sur le fond de l'accueil, avec quelques touches de saison (scripts/origami/src/scene3.js).
  // bulle de dialogue sobre dessous, puis jauge d'XP « fine et lumineuse » (corail, ocre doré à l'objectif).
  // La scène suit l'heure du téléphone (jour, crépuscule du matin, crépuscule du soir, nuit) et la saison (v0.36) ; une seule est chargée.
  import { onMount } from 'svelte'
  import { liveQuery } from 'dexie'
  import { db } from '../../db/db'
  import { momentAt, type Moment } from '../../engine/moment'
  import { HABILLAGE_LABEL, SAISON_BULLE, habillageAt, saisonAt, saisonKey, type Habillage } from '../../engine/saison'
  import { isMartie } from '../../engine/succes'
  import { ACCESSOIRES } from '../accessoires'
  import { cri } from '../sfx'
  import { lookLive } from '../look'
  import { dressScene } from './accessory'
  import { endormir } from '../fx/endormir'
  import './feu.css'

  let { today, goal, reached, bubble, streakText, festive = false }: { today: number; goal: number; reached: boolean; bubble: string[]; streakText: string; festive?: boolean } = $props()

  const loaders = import.meta.glob<string>('./scenes-min/*.svg', { query: '?raw', import: 'default' })
  const LABELS: Record<Moment, string> = { jour: 'en plein jour', aube: 'au crépuscule du matin', soir: 'au crépuscule du soir', nuit: 'de nuit' }

  function current(): Moment {
    // Aperçu en développement : ?m=jour|aube|soir|nuit
    if (import.meta.env.DEV) {
      const m = new URLSearchParams(location.search).get('m')
      if (m === 'jour' || m === 'aube' || m === 'soir' || m === 'nuit') return m
    }
    return momentAt()
  }

  function currentHab(): Habillage {
    // Aperçu en développement : ?s=printemps|ete|automne|hiver|hiver-colinde
    if (import.meta.env.DEV) {
      const h = new URLSearchParams(location.search).get('s')
      if (h && h in HABILLAGE_LABEL) return h as Habillage
    }
    return habillageAt()
  }

  let moment = $state<Moment>(current())
  let hab = $state<Habillage>(currentHab())
  let svg = $state('')
  let seq = 0

  async function load(h: Habillage, m: Moment) {
    const n = ++seq
    const s = await loaders[`./scenes-min/${h}-${m}.svg`]?.()
    if (n === seq && s) svg = s.replace('<svg ', '<svg preserveAspectRatio="xMidYMid slice" style="width:100%;height:100%" ')
  }
  $effect(() => { void load(hab, moment) })
  onMount(() => {
    const t = setInterval(() => { moment = current(); hab = currentHab() }, 60_000)
    return () => clearInterval(t)
  })

  // Nouvelle saison : Barza l'annonce à la première ouverture de la saison (une fête du jour passe avant).
  const SAISON_VUE = 'barza.saisonVue'
  let saisonNeuve = $state(false)
  $effect(() => {
    if (festive) return
    try {
      const k = saisonKey()
      const vue = localStorage.getItem(SAISON_VUE)
      if (vue !== k) {
        // Première installation : on retient la saison sans l'annoncer.
        if (vue !== null) saisonNeuve = true
        localStorage.setItem(SAISON_VUE, k)
      }
    } catch { /* stockage indisponible : pas d'annonce */ }
  })

  // Accessoire porté (Profil / Vestiaire) : posé sur la cigogne de la scène. Le mărțișor ne se porte qu'en mars.
  const profile = liveQuery(() => db.profile.get('me'))
  let worn = $derived($profile?.accessory)
  let acc = $derived(worn === 'martisor' && !isMartie(new Date()) ? undefined : worn)
  let calque = $derived(acc && acc in ACCESSOIRES ? ACCESSOIRES[acc as keyof typeof ACCESSOIRES].calque : undefined)
  let html = $derived(dressScene(svg, calque))

  // Toucher Barza : elle saute, claque du bec (cri) et répond dans la bulle quelques secondes.
  const REACTIONS: string[][] = [
    ['Mă gâdili!', 'Tu me chatouilles !'],
    ['Au!', 'Aïe, pas si fort !'],
    ['Mi-e bine lângă foc.', 'On est bien près du feu.'],
    ['Încă o frază?', 'Encore une phrase ?'],
  ]
  let poke = $state(false)
  let reaction = $state<string[] | null>(null)
  let last = -1
  let timer: ReturnType<typeof setTimeout> | undefined
  let pokeTimer: ReturnType<typeof setTimeout> | undefined
  function touch() {
    cri()
    poke = false
    requestAnimationFrame(() => (poke = true))
    clearTimeout(pokeTimer)
    pokeTimer = setTimeout(() => (poke = false), 600)
    let i = Math.floor(Math.random() * REACTIONS.length)
    if (i === last) i = (i + 1) % REACTIONS.length
    last = i
    reaction = REACTIONS[i]
    clearTimeout(timer)
    timer = setTimeout(() => (reaction = null), 4000)
  }
  let said = $derived(reaction ?? (saisonNeuve && !festive ? SAISON_BULLE[saisonAt()] : bubble))

  let pct = $derived(Math.max(0, Math.min(100, goal > 0 ? (today / goal) * 100 : 0)))
  let done = $derived(reached || (goal > 0 && today >= goal))
</script>

<div class="feu" role="group" aria-label="Barza assise près du feu, {LABELS[moment]}, {HABILLAGE_LABEL[hab]}">
  <div class="scn" class:poke use:endormir={{ defilement: true }}>
    <div class="art" aria-hidden="true">{@html html}</div>
    <button class="hit" aria-label="Barza. Touche-la pour qu’elle réagisse." onclick={touch}></button>
  </div>
  <div class="rpg" class:bulle-papier={$lookLive.bulle === 'papier'} class:bulle-brodee={$lookLive.bulle === 'brodee'} class:bulle-bois={$lookLive.bulle === 'bois'}>
    <p aria-live="polite"><b lang="ro">{said[0]}</b> {said[1]}</p>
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
  /* Scène épurée (v0.56) : plus de cadre ni de fond, elle est posée sur le fond de l'accueil. Format 1,3 / 1 réservé pendant le chargement. */
  .scn { position: relative; line-height: 0; overflow: hidden; aspect-ratio: 1.3 / 1; }
  /* Barza occupe environ 1 % à 45 % de la largeur et 26 % à 96 % de la hauteur. */
  .art { width: 100%; height: 100%; }
  .hit { position: absolute; left: 1%; top: 26%; width: 44%; height: 70%; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .hit:focus-visible { outline: 2px solid var(--ocre); outline-offset: -2px; border-radius: 10px; }
  /* Saut de Barza quand on la touche. */
  .poke :global(.stork) { animation: feu-poke .5s ease-out 1 !important; }
  :global(:root.reduce-motion) .poke :global(.stork) { animation: none !important; }
  @media (prefers-reduced-motion: reduce) { .poke :global(.stork) { animation: none !important; } }
  @keyframes feu-poke { 0% { transform: translateY(0); } 25% { transform: translateY(-8px); } 50% { transform: translateY(0); } 70% { transform: translateY(-3px); } 100% { transform: translateY(0); } }
  /* Phrase de Barza : une simple ligne sous la scène (audit UX, option A). Les bulles de la boutique gardent une forme de bulle. */
  .rpg { margin: 10px 2px 0; color: var(--text-2); font: 400 15px/1.45 var(--font-text); }
  .rpg:is(.bulle-papier, .bulle-brodee, .bulle-bois) { padding: 9px 13px; border-radius: 10px; background: var(--surface); }
  .rpg p { margin: 0; }
  .rpg b { font-weight: 800; color: var(--text); }
  .xpbox { margin: 24px 2px 0; }
  .top { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 6px; min-height: 24px; }
  .num b { font: 700 20px/1 var(--font-title); letter-spacing: -.02em; color: var(--text); }
  .num span { font: 600 12px var(--font-text); color: var(--text-2); margin-left: 6px; }
  .chip { font: 800 12px var(--font-text); color: var(--ocre); background: color-mix(in srgb, var(--ocre) 20%, var(--bg)); border: 1px solid color-mix(in srgb, var(--ocre) 55%, transparent); border-radius: 999px; padding: 4px 10px; }
  .trk { position: relative; height: 8px; border-radius: 999px; background: color-mix(in srgb, var(--text) 9%, transparent); }
  .gf { position: absolute; left: 0; top: 0; bottom: 0; width: var(--p); border-radius: 999px; overflow: hidden; background: linear-gradient(90deg, #c4402f, #ef6a5c 65%, #ff9d7e); box-shadow: 0 0 16px #ef6a5c77; transition: width .9s cubic-bezier(.2, .8, .2, 1); }
  .gf::before { content: ''; position: absolute; left: 6px; right: 6px; top: 1px; height: 2px; border-radius: 2px; background: #ffffff55; }
  .gf::after { content: ''; position: absolute; top: 0; bottom: 0; width: 40px; left: -50px; background: linear-gradient(100deg, transparent, #ffffff55, transparent); animation: gsheen 3.2s ease-in-out infinite 1s; }
  .done .gf { background: linear-gradient(90deg, #c98d3a, #e9b872 60%, #ffdd9a); box-shadow: 0 0 18px #e9b87299; }
  .foot { font: 500 11px var(--font-text); color: var(--text-2); margin-top: 5px; }
  @keyframes gsheen { 0%, 40% { left: -50px; } 80%, 100% { left: 110%; } }
  :global(:root.reduce-motion) .gf::after { display: none; }
  @media (prefers-reduced-motion: reduce) { .gf { transition: none; } .gf::after { animation: none; display: none; } }
</style>
