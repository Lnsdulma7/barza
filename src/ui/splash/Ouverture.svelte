<script lang="ts">
  // Ouverture de l'app « Le pli » (choisie par Léo le 2026-12-19) : une feuille de papier se plie en quatre coins,
  // puis devient Barza dans une salve de confettis, et le salut du moment apparaît avec sa traduction.
  // Jouée une fois par lancement ; un toucher l'interrompt. Animations réduites : Barza et le salut, sans mouvement.
  import { avecPrenom, prenomJoueur } from '../compte/etat.svelte'
  import { avecNom } from '../../engine/compte'
  import contente from '../../assets/cigogne/contente.svg?raw'
  import { getTargetLang } from '../../engine/langs'
  import { pair } from '../../engine/phrases-langue'
  import { dureeOuverture, ECLOSION, salut } from '../../engine/salut'
  import { PaperStage } from '../origami/paper'
  import { tri } from '../origami/prims.js'
  import { buzz, motifCoupable, unlockAudio } from '../sfx'
  import { finOuverture } from './fin'

  const CREME = ['#f6eee2', '#efe3cc']
  const CONFETTIS = [...CREME, '#c8433d', '#f2c94e']
  const RAYON = 110
  const SOMMETS: [number, number][] = [[0, -RAYON], [RAYON, 0], [0, RAYON], [-RAYON, 0]]
  // Un coin de la feuille : une facette éclairée, et le trait de pli entre ses deux bords.
  const coins = SOMMETS.map((a, i) => {
    const b = SOMMETS[(i + 1) % 4]
    return tri(CREME[i % 2], [...a, 0], [...b, 0], [0, 0, 30])
      + `<path d="M${a} L0,0 L${b}" stroke="#fffdf8" stroke-opacity=".5" stroke-width="1.2" fill="none"/>`
  })

  let visible = $state(true)
  let sortie = $state(false)
  let confettis = $state<HTMLCanvasElement>()
  let barza = $state<HTMLElement>()

  function reduireStocke(): boolean {
    try { return localStorage.getItem('barza.reduceMotion') === '1' } catch { return false }
  }
  const reduire = matchMedia('(prefers-reduced-motion: reduce)').matches || reduireStocke()
  const moment = salut(new Date().getHours())
  const [apprise, traduction] = pair(moment, avecPrenom(`ouverture.${moment}`))
  const bonjour = avecNom(`${apprise}, {nom}!`, prenomJoueur())

  // Musique selon l'interrupteur Sons. Chrome laisse jouer le son sans geste pour une app installée sur l'écran
  // d'accueil ; sinon rien n'est programmé : le son ne part jamais en retard, hors de l'ouverture.
  // Elle suit le mouvement : pas de musique quand les animations sont réduites.
  let taire = () => {}
  async function musique() {
    if (!(await unlockAudio()) || sortie) return
    const couper = await motifCoupable('ouverture')
    if (sortie) couper()
    else taire = couper
  }
  if (!reduire) void musique()

  let eclosion: ReturnType<typeof setTimeout> | undefined
  $effect(() => {
    if (reduire || !confettis || !barza) return
    const papier = new PaperStage(confettis)
    const { left, top, width, height } = barza.getBoundingClientRect()
    eclosion = setTimeout(() => {
      papier.burst(left + width / 2, top + height / 2, { n: 50, colors: CONFETTIS, speed: 7, up: 2, gravity: 0.12, size: 0.8 })
      void buzz([20, 30, 60])
    }, ECLOSION)
    return () => { clearTimeout(eclosion); papier.dispose() }
  })

  function fermer() {
    if (sortie) return
    sortie = true
    setTimeout(() => { visible = false; finOuverture() }, reduire ? 0 : 250)
  }
  /** Un toucher passe l'ouverture : le son et la vibration à venir s'arrêtent avec elle. */
  function passer() {
    taire()
    clearTimeout(eclosion)
    fermer()
  }
  setTimeout(fermer, dureeOuverture(reduire))
</script>

{#if visible}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div class="ouv" class:sortie class:fixe={reduire} style:--eclosion="{ECLOSION}ms" onclick={passer} role="presentation" aria-hidden="true">
    <div class="pli">
      <svg class="feuille" viewBox="-120 -120 240 240">
        {#each coins as coin, i}<g class="coin" style:--d="{150 + i * 200}ms">{@html coin}</g>{/each}
      </svg>
      <div class="barza" bind:this={barza}>{@html contente}</div>
    </div>
    <canvas bind:this={confettis}></canvas>
    <p class="salut" lang={getTargetLang()}>{bonjour}</p>
    {#if traduction}<p class="traduction">{traduction}</p>{/if}
  </div>
{/if}

<style>
  .ouv {
    position: fixed; inset: 0; z-index: 1000; background: var(--bg);
    display: flex; flex-direction: column; align-items: center; justify-content: center;
    transition: opacity .25s ease-out;
  }
  .ouv.sortie { opacity: 0; pointer-events: none; }
  .pli { position: relative; width: 240px; height: 240px; }
  /* L'ombre détache la feuille crème du fond en thème clair. */
  .feuille { width: 100%; height: 100%; overflow: visible; filter: drop-shadow(0 3px 5px rgb(60 35 15 / .35)); animation: deplier .3s var(--eclosion) ease-in forwards; }
  .coin { transform-box: view-box; transform-origin: 0 0; animation: plier .5s var(--d) cubic-bezier(.2, 1.3, .4, 1) both; }
  .barza { position: absolute; left: 25px; top: 25px; width: 190px; height: 190px; animation: surgir .5s var(--eclosion) cubic-bezier(.2, 1.7, .4, 1) both; }
  .barza :global(svg) { width: 100%; height: 100%; overflow: visible; }
  .salut { position: relative; margin: 4px 0 0; font-family: var(--font-title); font-weight: 600; font-size: 1.9rem; line-height: 1.15; animation: monter .5s 1.7s cubic-bezier(.2, 1.2, .4, 1) both; }
  .traduction { position: relative; margin: 4px 0 0; color: var(--text-2); animation: monter .5s 1.8s cubic-bezier(.2, 1.2, .4, 1) both; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; }
  .fixe .feuille { display: none; }
  .fixe .barza, .fixe .salut, .fixe .traduction { animation: none; }
  @keyframes plier { from { opacity: 0; transform: scale(1.6) rotate(40deg); } to { opacity: 1; transform: none; } }
  @keyframes deplier { to { opacity: 0; transform: scale(.3) rotate(45deg); } }
  @keyframes surgir { from { opacity: 0; transform: scale(.3); } to { opacity: 1; transform: none; } }
  @keyframes monter { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
</style>
