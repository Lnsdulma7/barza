<script lang="ts">
  // Vulpita sur l'écran d'entrée du test : l'image de la page, qui prend vie. Elle garde sa place et sa taille ; ses bulles
  // s'ouvrent au-dessus d'elle. La première image de la scène est exactement ce portrait : aucun saut quand elle démarre.
  import { onMount } from 'svelte'
  import { t } from '../../../i18n'
  import portrait from '../../../assets/minijeu/vulpita-contente.webp'
  import Bulle from '../../film/Bulle.svelte'
  import { Film } from '../../film/film.svelte'
  import { borne, doux, pop } from '../../film/temps'
  import { chargerVulpita, deroulerVulpita, imagesVulpita, sonsVulpita } from './vulpita'

  const textes = [t('vulpita.bulle1'), t('vulpita.bulle2')]
  const d = deroulerVulpita(textes[0], textes[1])
  const film = new Film({ charger: chargerVulpita, image: imagesVulpita(d), sons: sonsVulpita(d), fixe: d.attend, gardees: 90 })
  let toile = $state<HTMLCanvasElement>()

  let immobile = $derived(film.fixe || film.secours)
  let bulle = $derived(film.instant >= d.bulle2 ? 2 : film.instant >= d.bulle1 ? 1 : 0)
  let styleBulle = $derived.by(() => {
    if (immobile) return ''
    const ouverte = film.instant - (bulle === 2 ? d.bulle2 : d.bulle1)
    const reste = bulle === 1 ? 1 - doux((film.instant - d.bulle2 + 0.1) / 0.1) : 1
    return `opacity: ${borne(ouverte / 0.08) * reste}; transform: scale(${(0.6 + 0.4 * pop(ouverte / 0.24)) * (0.94 + 0.06 * reste)})`
  })

  onMount(() => (toile ? film.monter(toile) : undefined))
</script>

<div class="vulpita">
  <div class="dit" style={styleBulle} aria-live="polite">
    {#key bulle}
      {#if bulle}<Bulle texte={immobile ? textes.join('\n') : textes[bulle - 1]} pointe="calc(50% - 26px)" />{/if}
    {/key}
  </div>
  <img src={portrait} alt="" width="170" class:cachee={film.horloge !== null} />
  <canvas bind:this={toile} width="480" height="450" class:cachee={film.horloge === null} aria-hidden="true"></canvas>
</div>

<style>
  .vulpita { position: relative; width: 170px; }
  img { display: block; width: 100%; height: auto; }
  /* Le cadre de la scène est plus large que le portrait (960 × 900 au lieu de 840 × 900), centré sur lui. */
  canvas { position: absolute; top: 0; left: 50%; height: 100%; aspect-ratio: 960 / 900; translate: -50% 0; max-width: none; }
  @media (max-height: 600px) {
    .vulpita { width: 130px; margin-top: 60px; }
    .dit { bottom: calc(100% + 12px); }
    .dit :global(p) { padding: 9px 14px; font-size: 15px; }
  }
  .cachee { visibility: hidden; }
  .dit {
    position: absolute; bottom: calc(100% + 16px); left: 50%; width: min(100vw - 40px, 340px); margin-left: calc(min(100vw - 40px, 340px) * -.5);
    display: flex; justify-content: center; pointer-events: none; transform-origin: 42% calc(100% + 14px);
  }
</style>
