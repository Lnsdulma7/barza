<script lang="ts">
  // Un film de « Ta route » (demande de Léo, 2026-12-24) : Barza traverse la ville, puis son nom et un bouton. « Passer » va droit au nom.
  // Mêmes images dans toutes les langues ; les bulles et le nom viennent de l'appli. Fond blanc dans tous les thèmes, comme les images.
  // Animations réduites : la dernière image et le nom. Images absentes : `onechec`, la page « Ta route » continue sans le film.
  import { onMount } from 'svelte'
  import { fade } from 'svelte/transition'
  import { RETROUVAILLES } from '../../engine/films-ville'
  import { getTargetLang } from '../../engine/langs'
  import { t } from '../../i18n'
  import Bulle from '../film/Bulle.svelte'
  import { Film } from '../film/film.svelte'
  import { borne, doux, FPS, pop } from '../film/temps'
  import { FILMS } from './films'
  import { chargerFilm, nombreImages } from './images'
  import { dite, traduite } from './repliques'

  let { numero, ville, gains = [], onfin, onechec }: {
    /** De 1 à 9 (engine/films-ville.ts). */
    numero: number
    /** Nom de la ville. */
    ville: string
    /** Ce que la ville débloque, une ligne chacun. */
    gains?: string[]
    onfin: () => void
    onechec: () => void
  } = $props()

  /** Taille des images calculées. */
  const LARGEUR = 540
  const HAUTEUR = 1170
  /** Largeur pour laquelle les bulles ont été placées. */
  const REPERE = 390
  const BULLE_MAX = 300
  const MARGE = 12
  /** Le bouton arrive un peu après le nom de la ville. */
  const BOUTON = 0.7

  // svelte-ignore state_referenced_locally -- un film monté ne change pas de numéro
  const film = FILMS[numero - 1]
  // svelte-ignore state_referenced_locally
  const derniere = nombreImages(numero) - 1
  const lecteur = new Film({
    charger: (signal) => chargerFilm(numero, signal),
    image: (x) => borne(Math.floor((x + 0.01 / FPS) * FPS), 0, derniere),
    sons: film.sons,
    fixe: derniere / FPS,
    gardees: 14,
    attente: 12000,
  })

  let toile = $state<HTMLCanvasElement>()
  let bouton = $state<HTMLButtonElement>()
  let ecran = $state<HTMLElement>()
  let largeur = $state(REPERE)

  let fin = $derived(numero === RETROUVAILLES)
  let instant = $derived(lecteur.instant)
  let pret = $derived(lecteur.horloge !== null)
  let entreeTitre = $derived(instant - film.titre)
  let entreeBouton = $derived(doux((entreeTitre - BOUTON) / 0.3))
  let termine = $derived(pret && entreeBouton > 0)
  let bulles = $derived(lecteur.fixe ? [] : film.bulles.filter((b) => instant >= b.de && instant < b.a + 0.14))

  /** Place d'une bulle : centrée sur sa pointe, décalée de `dx`, sans jamais sortir de l'écran. */
  function place(b: (typeof film.bulles)[number]) {
    const pointe = (b.x / 100) * largeur
    const centre = pointe + (b.dx * largeur) / REPERE
    const large = Math.min(BULLE_MAX, 2 * (Math.min(centre, largeur - centre) - MARGE))
    return { large, gauche: centre - pointe - large / 2, pointe: pointe - centre }
  }

  $effect(() => { if (lecteur.secours) onechec() })
  $effect(() => { if (termine) bouton?.focus({ preventScroll: true }) })
  onMount(() => {
    // Le clavier entre dans le film ; « Passer » est sa première étape.
    ecran?.focus({ preventScroll: true })
    return toile ? lecteur.monter(toile) : undefined
  })
</script>

<div bind:this={ecran} class="film" tabindex="-1" role="dialog" aria-modal="true" aria-label={t('filmsVille.aria', { ville })} style:--teinte={film.couleur} out:fade|global={{ duration: lecteur.fixe ? 0 : 200 }}>
  <div class="cadre" bind:clientWidth={largeur}>
    <canvas bind:this={toile} width={LARGEUR} height={HAUTEUR} aria-hidden="true"></canvas>
    {#each bulles as b (b.texte)}
      {@const p = place(b)}
      <div class="dit" class:dessous={b.dessous} style:left="{b.x}%" style:bottom="{b.bas}%" style:opacity={borne((instant - b.de) / 0.08) * (1 - borne((instant - b.a) / 0.14))}
        style:transform="scale({(0.6 + 0.4 * pop((instant - b.de) / 0.26)) * (1 - 0.1 * borne((instant - b.a) / 0.14))})">
        <div class="corps" style:left="{p.gauche}px" style:width="{p.large}px" lang={getTargetLang()}>
          <Bulle titre={dite(b.texte)} texte={traduite(b.texte)} pointe="calc(50% + {p.pointe}px)" versHaut={b.dessous} />
        </div>
      </div>
    {/each}
    {#if pret && entreeTitre >= 0}
      <h1 style:top="{film.haut}%" style:opacity={doux(entreeTitre / 0.25)} style:transform="translateY({(1 - pop(entreeTitre / 0.42)) * 26}px)">
        <small>{fin ? t('filmsVille.retrouvailles') : t('filmsVille.etape', { n: numero })}</small>
        <span lang={getTargetLang()}>{fin ? dite('ensemble') : ville}</span>
      </h1>
    {/if}
  </div>

  {#if !pret}<div class="attente" aria-hidden="true"><i></i><i></i><i></i></div>{/if}
  {#if !termine}
    <button class="passer" onclick={() => (pret ? lecteur.aller(film.titre) : onechec())}>{t('filmsVille.passer')}</button>
  {/if}
  <div class="fin" class:cachee={!termine} style:opacity={entreeBouton} style:transform="translateY({(1 - entreeBouton) * 18}px)">
    {#each gains as g (g)}<span class="gain">{g}</span>{/each}
    <button bind:this={bouton} class="btn block" onclick={onfin}>{fin ? t('recompense.continuer') : t('recompense.decouvrir', { ville })}</button>
  </div>
</div>

<style>
  .film {
    position: fixed; inset: 0; z-index: 60; overflow: hidden; outline: 0; container-type: size; background: #fff; color: #2a1d16;
    user-select: none; -webkit-user-select: none; touch-action: manipulation; overscroll-behavior: contain;
  }
  /* L'image garde ses proportions, centrée ; son fond blanc se fond dans celui de l'écran. */
  .cadre { position: absolute; inset: 0; margin: auto; width: min(100cqw, 100cqh * 540 / 1170); aspect-ratio: 540 / 1170; }
  canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
  /* Écran plus large que l'image : ses bords se fondent dans le blanc au lieu de couper le sol net. */
  @container (min-aspect-ratio: 47 / 100) { canvas { mask-image: linear-gradient(90deg, #0000, #000 9%, #000 91%, #0000); } }
  .dit { position: absolute; width: 0; transform-origin: 0 calc(100% + 14px); }
  .corps { position: absolute; bottom: 0; display: flex; justify-content: center; }
  .dit.dessous { transform-origin: 0 -14px; }
  .dessous .corps { bottom: auto; top: 0; }
  h1 { position: absolute; left: 0; right: 0; margin: 0; text-align: center; color: var(--teinte); font-family: 'Plus Jakarta Sans', sans-serif; font-size: 50px; font-weight: 800; line-height: 1.15; letter-spacing: -.02em; }
  h1 small { display: block; font-size: 19px; font-weight: 700; letter-spacing: 0; }
  .passer {
    position: absolute; right: 8px; top: calc(8px + env(safe-area-inset-top)); min-height: 44px; padding: 0 14px; border: 0; background: none;
    color: #6b5d50; font: inherit; font-size: 15px; font-weight: 700; cursor: pointer;
  }
  .fin { position: absolute; left: 20px; right: 20px; bottom: calc(20px + env(safe-area-inset-bottom)); max-width: 520px; margin: auto; display: flex; flex-direction: column; align-items: center; gap: 6px; }
  .fin .btn { min-height: 60px; margin-top: 6px; font-family: var(--font-title); font-size: 19px; }
  .gain { padding: 5px 12px; border-radius: 999px; background: #fffdf8; border: 1.5px solid #e0d5c0; color: #2a1d16; font-size: 14px; font-weight: 700; }
  /* Images encore en route : trois points, seulement si l'attente se remarque. */
  .attente { position: absolute; inset: 0; margin: auto; width: fit-content; height: 12px; display: flex; gap: 10px; opacity: 0; animation: venir .3s .6s forwards; }
  .attente i { width: 12px; height: 12px; border-radius: 50%; background: var(--teinte); animation: battre 1s infinite alternate ease-in-out; }
  .attente i:nth-child(2) { animation-delay: .2s; }
  .attente i:nth-child(3) { animation-delay: .4s; }
  @keyframes venir { to { opacity: 1; } }
  @keyframes battre { from { opacity: .3; } }
  .cachee { visibility: hidden; }
  @container (max-height: 700px) { h1 { font-size: 40px; } h1 small { font-size: 16px; } .fin { bottom: calc(12px + env(safe-area-inset-bottom)); gap: 4px; } .fin .btn { min-height: 54px; } .gain { padding: 3px 10px; font-size: 13px; } }
</style>
