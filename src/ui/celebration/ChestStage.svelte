<script lang="ts">
  // Coffre en origami (v0.43) à ouvrir (pages de célébration, v0.28) : il flotte et scintille tant qu'il est fermé (son « Miroitement »),
  // se secoue au toucher, le couvercle se soulève, les rayons tournent et le butin jaillit.
  // Sons : « Trésor » à l'ouverture (coffre en bois) ou « Trésor du dragon » (coffre de boss), puis « Butin du jour ».
  // Vibrations et sons suivent les réglages du Profil (feedback). Animation réduite : le coffre s'ouvre sans mouvement.
  import { t } from '../../i18n'
  import { onDestroy } from 'svelte'
  import { isRareLoot, type ChestContent, type ChestLook } from '../../engine/objets'
  import { objetIcon } from '../coeurs/store'
  import { confetti, originOf, reducedMotion } from '../fx/confetti'
  import leuUrl from '../../assets/icones/leu.svg?url'
  import { feedback } from '../sfx'
  import { CHEST_GLOW, PLIS_CORPS, PLIS_COUVERCLE, chestImages, raysSvg } from '../origami/chest'
  import { skinIcon } from '../skins/store'

  let { look, ouvrir, onopened, sobre = false }: { look: ChestLook; ouvrir: () => Promise<ChestContent | undefined>; onopened: (c: ChestContent | undefined) => void; sobre?: boolean } = $props()
  let phase = $state<'ferme' | 'secoue' | 'tension' | 'ouvert'>('ferme')
  // Objet rare (v0.38, « Ça gonfle et ça éclate » + « Montée de cuivres », choisis par Léo le 2026-12-17) : 2 s de tension, puis l'explosion.
  let lvl = $state(0)
  let rare = $state(false)
  let content = $state<ChestContent | undefined>()
  let root = $state<HTMLElement>()
  const im = $derived(chestImages(look))
  const halo = $derived(CHEST_GLOW[look])
  // Coffre de fête (v0.37) : les 3 skins jaillissent ; sinon les objets, puis les lei.
  const lootIcons = $derived<string[]>(content ? (content.skins?.length ? content.skins.map(skinIcon) : [...[content.objet, ...(content.extra ? [content.extra] : [])].map(objetIcon), ...(content.lei ? [leuUrl] : [])]) : [])

  // Scintillement sonore tant que le coffre est fermé.
  let loop: ReturnType<typeof setInterval> | undefined
  $effect(() => {
    if (phase === 'ferme' && !loop) {
      void feedback('coffre-boucle')
      loop = setInterval(() => void feedback('coffre-boucle'), 1800)
    }
  })
  const stop = () => { clearInterval(loop); loop = undefined }
  const timers: ReturnType<typeof setTimeout>[] = []
  const later = (ms: number, fn: () => void) => { timers.push(setTimeout(fn, reducedMotion() ? Math.min(ms, 60) : ms)) }
  onDestroy(() => { stop(); timers.forEach(clearTimeout) })

  function reveal(c: ChestContent | undefined) {
    content = c
    phase = 'ouvert'
    lvl = 0
    if (rare) {
      // La musique « rare » a déjà joué : l'explosion tombe à 2,0 s.
      if (!sobre) confetti(originOf(root), 160, ['#ffd966', '#f2c230', '#fff6c8', '#ef6a5c', '#fff'])
      later(1700, () => onopened(c))
      return
    }
    void feedback(look === 'boss' ? 'dragon' : 'coffre')
    if (!sobre) confetti(originOf(root), look === 'boss' ? 120 : 80)
    if (look !== 'boss') later(1100, () => void feedback('butin'))
    later(look === 'boss' ? 1700 : 1500, () => onopened(c))
  }

  /** Ouvrir depuis un bouton de la page (« Ouvrir le coffre »), comme si on touchait le coffre. */
  export function ouvrirCoffre() { void open() }

  async function open() {
    if (phase !== 'ferme') return
    phase = 'secoue'
    stop()
    const c = await ouvrir()
    rare = isRareLoot(c)
    if (!rare) {
      later(900, () => reveal(c))
      return
    }
    // Montée : le coffre gonfle, rougeoie et tremble de plus en plus fort, puis éclate.
    phase = 'tension'
    lvl = 1
    void feedback('rare')
    later(800, () => (lvl = 2))
    later(1400, () => (lvl = 3))
    later(2000, () => reveal(c))
  }
</script>

<div class="stage" bind:this={root} class:boss={look === 'boss'} class:tension={phase === 'tension'} class:boom={phase === 'ouvert' && rare} style:--glow={halo.glow}>
  <div class="flash"></div>
  <svg class="ring" viewBox="-22 -22 44 44" aria-hidden="true"><polygon points="18,0 14.6,10.6 5.6,17.1 -5.6,17.1 -14.6,10.6 -18,0 -14.6,-10.6 -5.6,-17.1 5.6,-17.1 14.6,-10.6" fill="none" stroke="#ffe28a" stroke-width="3" stroke-linejoin="round" /></svg>
  <div class="rays" class:on={phase === 'ouvert'} aria-hidden="true">{@html raysSvg(halo.ray, halo.ray2)}</div>
  <button class="chest" class:idle={phase === 'ferme'} class:shake={phase === 'secoue'} class:l1={lvl === 1} class:l2={lvl === 2} class:l3={lvl === 3} class:open={phase === 'ouvert'} onclick={open} aria-label={t('chestStage.ouvrir')} disabled={phase !== 'ferme'}>
    <span class="glow"></span>
    <img class="cal lueur" src={im.lueur} alt="" />
    <img class="cal corps" src={im.corps} alt="" />
    <img class="cal pieces" src={im.pieces} alt="" />
    <span class="cal plis" aria-hidden="true">{@html PLIS_CORPS}</span>
    <img class="cal lid" src={im.couvercle} alt="" />
    <span class="cal plis plis-lid" aria-hidden="true">{@html PLIS_COUVERCLE}</span>
    <span class="heat"></span>
  </button>
  {#if phase === 'ferme'}
    {#each [[6, 10, 0], [88, 22, 0.6], [10, 78, 1.1], [84, 80, 0.3], [48, 0, 0.9]] as [x, y, d]}
      <img class="spark" src={objetIcon('etincelle')} alt="" style:left="{x}%" style:top="{y}%" style:animation-delay="{d}s" />
    {/each}
  {/if}
  {#each lootIcons as icon, i}
    <img class="loot" class:on={phase === 'ouvert'} src={icon} alt="" style:--lx="{(i - (lootIcons.length - 1) / 2) * 76}px" style:--d="{i * 0.12}s" />
  {/each}
</div>

<style>
  .stage { position: relative; width: 100%; height: 220px; margin-top: 14px; display: grid; place-items: center; }
  .chest { position: relative; width: 176px; height: 176px; padding: 0; border: 0; background: none; cursor: pointer; }
  .chest:disabled { cursor: default; }
  .boss .chest { width: 190px; height: 190px; }
  .cal { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .plis { opacity: 0; pointer-events: none; }
  .plis :global(svg) { width: 100%; height: 100%; display: block; }
  .lid, .plis-lid { transform-origin: 50% 50%; }
  .lid { z-index: 2; }
  .plis-lid { z-index: 3; }
  .lueur { opacity: 0; transition: opacity .3s; }
  .pieces { opacity: 0; transition: opacity .3s; }
  .glow { position: absolute; left: 50%; top: 50%; width: 300px; height: 300px; margin: -150px; border-radius: 50%; background: radial-gradient(closest-side, var(--glow), transparent); z-index: -1; animation: breathe 2.2s ease-in-out infinite; }
  .heat { position: absolute; inset: -8%; border-radius: 40%; background: radial-gradient(closest-side, rgba(255, 244, 200, .75), rgba(255, 120, 60, .45) 60%, transparent); opacity: 0; z-index: 4; pointer-events: none; }
  .idle { animation: bob 2.2s ease-in-out infinite; }
  .shake { animation: shake .5s steps(6) 2; }
  .open .lid, .open .plis-lid { animation: lid .6s cubic-bezier(.2, 1.4, .4, 1) forwards; }
  .open .lueur, .open .pieces { opacity: 1; }
  .rays { position: absolute; left: 50%; top: 50%; width: 440px; height: 440px; margin: -220px; opacity: 0; pointer-events: none;
    mask: radial-gradient(closest-side, #000 25%, transparent); -webkit-mask: radial-gradient(closest-side, #000 25%, transparent); }
  .rays :global(svg) { width: 100%; height: 100%; display: block; }
  .rays.on { opacity: 1; animation: spin 12s linear infinite, fade .4s both; }
  .spark { position: absolute; width: 20px; height: 20px; opacity: 0; animation: twk 1.8s ease-in-out infinite; }
  .loot { position: absolute; left: 50%; top: 44%; width: 64px; height: 64px; margin: -32px; opacity: 0; pointer-events: none; z-index: 6; }
  .loot.on { animation: loot .9s cubic-bezier(.2, 1.3, .4, 1) forwards; animation-delay: var(--d); }
  /* Objet rare : le coffre gonfle et rougeoie (2 s), ses plis s'allument, il tremble de plus en plus fort, puis flash, couvercle projeté et onde de choc.
     Pas de filtre CSS sur le coffre (coûteux sur Android) : un voile chaud monte par-dessus. */
  .flash { position: fixed; inset: 0; background: #fff; opacity: 0; pointer-events: none; z-index: 9; }
  .ring { position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -20px; opacity: 0; pointer-events: none; z-index: 8; }
  .chest { transition: transform 2s cubic-bezier(.5, 0, .9, .6); }
  .tension .chest { transform: scale(1.3); }
  .tension .heat { opacity: .75; transition: opacity 2s ease-in; }
  .tension .plis { animation: plis 2s ease-in forwards; }
  .tension .glow { background: radial-gradient(closest-side, rgba(255, 120, 60, .8), transparent); transform: scale(1.5); transition: all 2s ease-in; }
  .tension .chest.l1 { animation: shk1 .12s linear infinite; }
  .tension .chest.l2 { animation: shk2 .1s linear infinite; }
  .tension .chest.l3 { animation: shk3 .07s linear infinite; }
  .boom .chest { transition: none; }
  .boom .flash { animation: flash .55s ease-out forwards; }
  .boom .ring { animation: ringx .8s ease-out forwards; }
  .boom .open .lid, .boom .open .plis-lid { animation: lidfly .8s ease-in forwards; }
  .boom .plis, .open .heat { opacity: 0; }
  @keyframes plis { from { opacity: 0; } to { opacity: 1; } }
  @keyframes shk1 { 0%, 100% { translate: 0 0; } 25% { translate: -2px 0; rotate: -1deg; } 75% { translate: 2px -1px; rotate: 1deg; } }
  @keyframes shk2 { 0%, 100% { translate: 0 0; } 25% { translate: -5px 0; rotate: -3deg; } 75% { translate: 5px -2px; rotate: 3deg; } }
  @keyframes shk3 { 0%, 100% { translate: 0 0; } 25% { translate: -9px 0; rotate: -5deg; } 75% { translate: 9px -3px; rotate: 5deg; } }
  @keyframes lidfly { 0% { transform: none; opacity: 1; } 100% { transform: translate(70px, -240px) rotate(60deg); opacity: 0; } }
  @keyframes flash { from { opacity: 1; } to { opacity: 0; } }
  @keyframes ringx { 0% { opacity: .95; transform: scale(1); } 100% { opacity: 0; transform: scale(9); } }
  @keyframes breathe { 50% { transform: scale(1.12); opacity: .7; } }
  @keyframes bob { 50% { transform: translateY(-8px); } }
  @keyframes shake { 0%, 100% { transform: none; } 20% { transform: translate(-4px, 0) rotate(-3deg); } 40% { transform: translate(4px, -2px) rotate(3deg); } 60% { transform: translate(-3px, 0) rotate(-2deg); } 80% { transform: translate(3px, -2px) rotate(2deg); } }
  @keyframes lid { 0% { transform: none; } 35% { transform: translateY(-46px) rotate(-14deg); } 100% { transform: translateY(-34px) rotate(-9deg); } }
  @keyframes spin { to { transform: rotate(360deg); } }
  @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes twk { 0%, 100% { opacity: 0; transform: scale(.4) rotate(0); } 50% { opacity: 1; transform: scale(1) rotate(45deg); } }
  @keyframes loot { 0% { opacity: 0; transform: translate(0, 30px) scale(.2) rotate(-40deg); } 25% { opacity: 1; } 60% { transform: translate(var(--lx), -104px) scale(1.25) rotate(8deg); } 100% { opacity: 1; transform: translate(var(--lx), -84px) scale(1); } }
  @media (prefers-reduced-motion: reduce) { .stage * { animation: none !important; transition: none !important; } .tension .chest { transform: none; } .flash, .ring, .heat { display: none; } .boom .open .lid, .boom .open .plis-lid { opacity: 1; } .open .lid { transform: translateY(-34px) rotate(-9deg); } .loot.on { opacity: 1; transform: translate(var(--lx), -84px); } .rays.on { animation: none; } }
  :global(.reduce-motion) .stage * { animation: none !important; transition: none !important; }
  :global(.reduce-motion) .tension .chest { transform: none; }
  :global(.reduce-motion) .flash, :global(.reduce-motion) .ring, :global(.reduce-motion) .heat { display: none; }
  :global(.reduce-motion) .boom .open .lid { opacity: 1; }
  :global(.reduce-motion) .open .lid { transform: translateY(-34px) rotate(-9deg); }
  :global(.reduce-motion) .loot.on { opacity: 1; transform: translate(var(--lx), -84px); }
</style>
