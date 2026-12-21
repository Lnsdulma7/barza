<script lang="ts">
  // Accueil : scène du feu en trois-quarts (v0.65, choix de Léo du 2026-12-21) : Barza sur une patte, adossé au noyer,
  // le feu devant lui, paysage et astre de la saison (4 variantes : printemps aube, été jour, automne soir, hiver nuit).
  // Calques WebP rendus depuis la maquette 3D + soleil ou lune vectoriels déjà validés, boucle CSS de 12 s
  // (feuille, ébrouement, s'adosse, bûche qui craque, clignements). Une seule saison chargée.
  // L'ancienne scène de l'étang (etang.svg, v0.64) reste dans le dossier mais n'est plus chargée.
  // bulle de dialogue sobre dessous, puis jauge d'XP « fine et lumineuse » (corail, ocre doré à l'objectif).
  import { onMount } from 'svelte'
  import { SAISON_BULLE, saisonAt, saisonKey, type Saison } from '../../engine/saison'
  import { cri } from '../sfx'
  import { lookLive } from '../look'
  import { endormir } from '../fx/endormir'
  import './feu3q/feu3q.css'

  let { today, goal, reached, bubble, streakText, festive = false }: { today: number; goal: number; reached: boolean; bubble: string[]; streakText: string; festive?: boolean } = $props()

  const VARIANTE: Record<Saison, string> = { printemps: 'printemps-aube', ete: 'ete-jour', automne: 'automne-soir', hiver: 'hiver-nuit' }
  const LABEL: Record<Saison, string> = {
    printemps: 'au printemps, à l’aube',
    ete: 'en été, en plein jour',
    automne: 'en automne, le soir, sous les feuilles qui tombent',
    hiver: 'en hiver, la nuit, sous la neige',
  }
  const saison = saisonAt()
  // Adresses des images (seules celles de la saison affichée sont téléchargées par le navigateur).
  const IMAGES = import.meta.glob('./feu3q/*/*.webp', { query: '?url&no-inline', import: 'default', eager: true }) as Record<string, string>
  const FRAGMENTS = import.meta.glob('./feu3q/*.html', { query: '?raw', import: 'default' }) as Record<string, () => Promise<string>>

  let svg = $state('')
  onMount(() => {
    const v = VARIANTE[saison]
    // Chargé à part pour ne pas alourdir le démarrage.
    void FRAGMENTS[`./feu3q/${v}.html`]().then((h) => {
      svg = h.replace(/src="([\w-]+\/[\w]+\.webp)"/g, (_, f: string) => `src="${IMAGES[`./feu3q/${f}`] ?? ''}" decoding="async"`)
    })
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

  // Accessoires du Vestiaire : pas encore dessinés pour cette Barza en trois-quarts (calques images, pas de repère <!--ACC-->).
  let html = $derived(svg)

  // Toucher Barza : elle saute, claque du bec (cri) et répond dans la bulle quelques secondes.
  const REACTIONS: string[][] = [
    ['Mă gâdili!', 'Tu me chatouilles !'],
    ['Au!', 'Aïe, pas si fort !'],
    ['Ce bine e lângă foc!', 'Qu’on est bien près du feu !'],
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

<div class="feu" role="group" aria-label="Barza près du feu, {LABEL[saison]}">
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
  .scn { position: relative; line-height: 0; overflow: hidden; aspect-ratio: 260 / 182; border-radius: var(--radius); }
  /* Barza (feu) occupe environ 21 % à 43 % de la largeur et 47 % à 88 % de la hauteur. */
  .art { width: 100%; height: 100%; }
  .hit { position: absolute; left: 19%; top: 44%; width: 26%; height: 46%; background: none; border: 0; padding: 0; cursor: pointer; -webkit-tap-highlight-color: transparent; }
  .hit:focus-visible { outline: 2px solid var(--ocre); outline-offset: -2px; border-radius: 10px; }
  /* Saut de Barza quand on la touche. */
  .poke :global(.q-pk) { animation: feu-poke .5s ease-out 1 !important; }
  :global(:root.reduce-motion) .poke :global(.q-pk) { animation: none !important; }
  @media (prefers-reduced-motion: reduce) { .poke :global(.q-pk) { animation: none !important; } }
  @keyframes feu-poke { 0% { transform: translateY(0); } 25% { transform: translateY(-4%); } 50% { transform: translateY(0); } 70% { transform: translateY(-1.5%); } 100% { transform: translateY(0); } }
  /* Phrase de Barza : une simple ligne sous la scène (audit UX, option A). Les bulles de la boutique gardent une forme de bulle. */
  .rpg { margin: 10px 2px 0; color: var(--text-2); font: 400 15px/1.45 var(--font-text); }
  .rpg:is(.bulle-papier, .bulle-brodee, .bulle-bois) { padding: 9px 13px; border-radius: 10px; background: var(--surface); }
  /* Une seule ligne, toujours : pas de retour à la ligne ; ce qui dépasse est coupé (filet de sécurité, les phrases restent courtes). */
  .rpg p { margin: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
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
