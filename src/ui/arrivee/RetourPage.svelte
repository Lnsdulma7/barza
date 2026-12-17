<script lang="ts">
  // R1 « L'aube au nid » (VALIDÉE par Léo le 2026-12-17) : la scène du feu passe de la nuit à l'aube, Barza se réveille,
  // 5 plumes tombent dans leurs cases (les 5 cartes faciles). Jamais le nombre de jours manqués.
  import { onMount, onDestroy } from 'svelte'
  import '../home/feu.css'
  import { habillageAt } from '../../engine/saison'
  import type { RetourTon } from '../../engine/arrivee'
  import plume from '../../assets/objets/plume.svg?url'
  import { Confetti, Timeline } from './anim'
  import type { ArriveeAudio } from './audio'
  import { sceneRaw } from './scenes'

  let { ton, faciles, rm, audio, titleId, onaction, onlater }: {
    ton: RetourTon; faciles: number; rm: boolean; audio: ArriveeAudio; titleId: string
    onaction: () => void; onlater: () => void
  } = $props()

  const TXT: Record<RetourTon, { ov: string; ro: string; fr: string; sb: string }> = {
    a: { ov: 'De retour au nid', ro: 'Bine ai revenit !', fr: 'Bon retour !', sb: 'On reprend en douceur, avec des mots que tu connais déjà.' },
    b: { ov: 'Ça faisait un moment', ro: 'Mi-a fost dor de tine !', fr: 'Tu m’as manqué !', sb: 'Tes mots t’ont attendu : aucun ne s’est perdu.' },
    c: { ov: 'Le nid t’attendait', ro: 'Totul e la locul lui.', fr: 'Tout est à sa place.', sb: 'On repart tranquillement : quelques cartes, et c’est tout.' },
    g: { ov: 'Le gel t’a protégé', ro: 'Nu s-a pierdut nimic !', fr: 'Rien n’est perdu !', sb: 'Ta série a tenu grâce à un gel. On garde la flamme ?' },
  }
  const t = $derived(TXT[ton])
  const slots = $derived(Math.max(0, Math.min(5, faciles)))
  let nuit = $state('')
  let aube = $state('')
  let day = $state(rm)
  let shown = $state(rm ? 9 : 0)
  let fallen = $state(rm ? 9 : 0)
  let cv = $state<HTMLCanvasElement>()
  const tl = new Timeline()
  let fx: Confetti | undefined

  onMount(async () => {
    const h = habillageAt()
    ;[nuit, aube] = await Promise.all([sceneRaw(`${h}-nuit`, 'rn_'), sceneRaw(`${h}-aube`, 'ra_')])
    if (rm) return
    if (cv) fx = new Confetti(cv, rm)
    const A = audio
    A.crackle(0, 3.2, 10, 0.05)
    tl.at(600, () => {
      day = true
      A.flute(62, 0, 0.55); A.flute(64, 0.5, 0.45); A.flute(65, 0.9, 0.5); A.flute(67, 1.35, 0.5); A.flute(69, 1.8, 1.4)
      for (const m of [50, 57, 62, 65]) A.flute(m, 1.8, 1.6, 0.05)
    })
    tl.at(2300, () => { A.vibe([25, 50, 25]); A.bell(81, 0, 0.08); A.bell(86, 0.12, 0.06) })
    tl.at(1900, () => (shown = 1))
    tl.at(2700, () => (shown = 2))
    const sc = [74, 76, 79, 81, 86]
    for (let i = 0; i < slots; i++) tl.at(3650 + i * 260, () => { fallen = i + 1; A.bell(sc[i], 0, 0.1); A.vibe(12) })
    const end = 3650 + slots * 260
    tl.at(end, () => fx?.burst(window.innerWidth / 2, window.innerHeight * 0.55, 26, ['#ffd23f', '#fff4c2', '#e9b872'], 's', 1.6, 0.02))
    tl.at(end + 150, () => (shown = 9))
  })
  onDestroy(() => { tl.dispose(); fx?.dispose() })
</script>

<section class="ar-pg">
  <div class="ar-stage feu" aria-hidden="true">
    <div class="sc night">{@html nuit}</div>
    <div class="sc dawn" class:day>{@html aube}</div>
    {#if !rm}<span class="zz" class:off={day}><i>Z</i><i>Z</i><i>Z</i></span>{/if}
    <canvas class="ar-cv" bind:this={cv}></canvas>
  </div>
  <div class="ar-sheet">
    <p class="ar-ov ar-in" class:on={shown >= 1}>{t.ov}</p>
    <h2 class="ar-tt ar-in" class:on={shown >= 1} id={titleId} tabindex="-1" lang="ro">{t.ro}</h2>
    <p class="ar-ro ar-in" class:on={shown >= 1}>{t.fr}</p>
    <p class="ar-sb ar-in" class:on={shown >= 1}>{t.sb}</p>
    {#if slots > 0}
      <div class="slots" aria-hidden="true">
        {#each Array(slots) as _, i (i)}
          <span class="slot" class:got={fallen > i}><img class="ar-px" class:fall={!rm && shown >= 2 && fallen <= i} class:in-place={fallen > i} src={plume} width="32" alt="" style="--fx:{(i - 2) * 14 + (i % 2 ? 18 : -18)}px;animation-delay:{i * 0.26}s" /></span>
        {/each}
      </div>
      <p class="how ar-in" class:on={shown >= 9}>{slots} {slots > 1 ? 'cartes que tu connais déjà' : 'carte que tu connais déjà'}</p>
    {/if}
    <div class="ar-actions ar-in" class:on={shown >= 9}>
      <button class="btn block" onclick={onaction}>{ton === 'g' ? 'On continue' : slots > 0 ? 'Reprendre en douceur' : 'Voir mes révisions'}</button>
      <button class="ar-later" onclick={onlater}>Plus tard</button>
    </div>
  </div>
</section>

<style>
  .sc { position: absolute; inset: 0; }
  .sc :global(svg) { position: absolute; inset: 0; width: 100%; height: 100%; }
  .dawn { opacity: 0; transition: opacity 2.2s ease-in-out; }
  .dawn.day { opacity: 1; }
  .zz { position: absolute; left: 52%; top: 36%; transition: opacity .6s; }
  .zz.off { opacity: 0; }
  .zz i { position: absolute; font: 800 14px var(--font-title); color: #f6eee4; font-style: normal; opacity: 0; animation: zz 2.4s infinite; }
  .zz i:nth-child(2) { left: 10px; top: -10px; font-size: 12px; animation-delay: .8s; }
  .zz i:nth-child(3) { left: 20px; top: -20px; font-size: 12px; animation-delay: 1.6s; }
  @keyframes zz { 0% { transform: translate(0, 0); opacity: 0; } 25% { opacity: 1; } 100% { transform: translate(14px, -40px); opacity: 0; } }
  .slots { display: flex; gap: 10px; margin-top: 18px; }
  .slot { width: 50px; height: 50px; border-radius: 14px; background: var(--surface-2); display: grid; place-items: center; box-shadow: inset 0 2px 0 rgba(0,0,0,.3); transition: background .3s; }
  .slot.got { background: color-mix(in srgb, var(--surface-2), var(--text) 9%); }
  .slot img { opacity: 0; }
  .slot img.fall { animation: feather 1s cubic-bezier(.3, .6, .4, 1) both; }
  .slot img.in-place { opacity: 1; }
  @keyframes feather { 0% { transform: translate(var(--fx), -260px) rotate(-30deg); opacity: 0; } 15% { opacity: 1; } 35% { transform: translate(calc(var(--fx) * -.6), -170px) rotate(24deg); } 60% { transform: translate(calc(var(--fx) * .4), -80px) rotate(-16deg); } 85% { transform: translate(calc(var(--fx) * -.1), -12px) rotate(8deg); } 100% { transform: none; opacity: 1; } }
  .how { font-size: 13px; color: var(--text-2); font-weight: 600; margin: 10px 0 0; }
  @media (prefers-reduced-motion: reduce) { .dawn { transition: none; } .zz { display: none; } }
</style>
