<script lang="ts">
  // Animation d'ouverture « Point de croix » (VALIDÉE par Léo le 2026-12-10) : un losange brodé
  // se dessine du centre vers les bords, puis la cigogne surgit au milieu. 1,2 s, jouée une fois
  // par lancement de l'app ; un toucher l'interrompt. Animations réduites : écran fixe 0,3 s.
  import { t } from '../../i18n'
  import contenteFr from '../../assets/cigogne/contente.svg?raw'
  import contenteEn from '../../assets/cigogne/en-contente.svg?raw'
  import { BOOT_TARGET_LANG } from '../../engine/langs'
  const contente = BOOT_TARGET_LANG === 'en' ? contenteEn : contenteFr
  import { getTargetLang } from '../../engine/langs'
  import { dureeOuverture, losange, salut } from '../../engine/salut'
  import { feedback, unlockAudio } from '../sfx'
  import { finOuverture } from './fin'

  let visible = $state(true)
  let sortie = $state(false)
  function reduireStocke(): boolean {
    try { return localStorage.getItem('barza.reduceMotion') === '1' } catch { return false }
  }
  const reduire = matchMedia('(prefers-reduced-motion: reduce)').matches || reduireStocke()
  const points = losange()
  const bonjour = salut(new Date().getHours())

  // Musique « Point par point » (v0.12.5), selon l'interrupteur Sons. Chrome laisse jouer le son sans geste
  // pour une app installée sur l'écran d'accueil ; sinon elle part au premier toucher pendant l'animation.
  // Rien n'est programmé tant que l'audio est bloqué : le son ne part jamais en retard, hors de l'ouverture.
  let joue = false
  async function musique() {
    if (joue) return
    if (!(await unlockAudio()) || joue) return
    joue = true
    void feedback('ouverture')
  }
  void musique()

  function toucher() {
    void musique()
    fermer()
  }
  function fermer() {
    if (sortie) return
    sortie = true
    setTimeout(() => { visible = false; finOuverture() }, reduire ? 0 : 250)
  }
  setTimeout(fermer, dureeOuverture(reduire) + (reduire ? 0 : 250))
</script>

{#if visible}
  <!-- svelte-ignore a11y_click_events_have_key_events -->
  <div class="ouv" class:sortie class:fixe={reduire} onclick={toucher} role="presentation" aria-hidden="true">
    <div class="bx">
      <svg class="los" viewBox="0 0 13 13" shape-rendering="crispEdges">
        {#each points as p}
          <rect class="px" style="--d:{p.d}" x={p.x} y={p.y} width="1.04" height="1.04" fill={p.ocre ? '#e9b872' : '#ef6a5c'} />
        {/each}
      </svg>
      <div class="st">{@html contente}</div>
    </div>
    <p class="titre">{t('ouverture.titre')}</p>
    <p class="salut" lang={getTargetLang()}>{bonjour}</p>
  </div>
{/if}

<style>
  .ouv {
    position: fixed; inset: 0; z-index: 1000; background: var(--bg);
    display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 6px;
    transition: opacity .25s ease-out;
  }
  .ouv.sortie { opacity: 0; pointer-events: none; }
  .bx { position: relative; width: min(64vw, 280px); aspect-ratio: 1; }
  .los { position: absolute; inset: 0; width: 100%; height: 100%; opacity: .75; }
  .st { position: absolute; width: 52%; left: 24%; top: 22%; }
  .st :global(svg) { width: 100%; height: auto; image-rendering: pixelated; }
  .titre { margin: 0; font-family: var(--font-title); font-weight: 600; font-size: 2.4rem; line-height: 1.1; }
  .salut { margin: 0; color: var(--text-2); }
  .px { transform-box: fill-box; transform-origin: center; animation: pt .12s calc(var(--d) * 80ms) both; }
  .st { animation: pop .4s .6s cubic-bezier(.3, 1.6, .5, 1) both; }
  .titre, .salut { animation: monte .35s .85s both; }
  .fixe .px, .fixe .st, .fixe .titre, .fixe .salut { animation: none; }
  @keyframes pt { from { transform: scale(0); } to { transform: none; } }
  @keyframes pop { from { transform: scale(.3); opacity: 0; } to { transform: none; opacity: 1; } }
  @keyframes monte { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
</style>
