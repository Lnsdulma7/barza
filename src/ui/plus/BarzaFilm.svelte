<script lang="ts">
  // Petite boucle de Barza (l'étoile à la main) tirée des images de « Objectif du jour atteint » : le même fichier, déjà gardé hors connexion.
  // Animations réduites, ou images absentes : une pose fixe.
  import { onMount } from 'svelte'
  import paquetUrl from '../../assets/objectif/barza.pack?url'
  import paquet from '../../assets/objectif/barza.json'
  import { chargerPaquet } from '../film/pellicule'
  import { reducedMotion } from '../fx/confetti'

  let { debut = 64, taille = 128 }: { /** Première image de la boucle, parmi les images de Barza. */ debut?: number; taille?: number } = $props()
  /** Douze images, une toutes les quatre : la pose de gloire dure deux secondes, la boucle se referme. */
  const IMAGES = 12
  const PAS = 4
  const NUAGES = 3

  // Le fichier est lu une seule fois pour toutes les boucles de la session.
  let paquetLu: Promise<Blob[]> | undefined
  const lire = () => (paquetLu ??= chargerPaquet(paquetUrl, paquet.tailles).catch((e) => ((paquetLu = undefined), Promise.reject(e))))

  let adresses = $state<string[]>([])
  let n = $state(0)

  onMount(() => {
    let ferme = false
    let minuteur = 0
    const urls: string[] = []
    lire()
      .then((blobs) => {
        if (ferme) return
        for (let k = 0; k < IMAGES; k++) urls.push(URL.createObjectURL(blobs[NUAGES + Math.min(debut, 112 - 1 - (IMAGES - 1) * PAS) + k * PAS]))
        // On attend que toutes les images soient décodées : sinon l'image change avant d'être prête et Barza clignote.
        return Promise.all(urls.map((u) => { const i = new Image(); i.src = u; return i.decode().catch(() => undefined) })).then(() => {
          if (ferme) return
          adresses = urls
          if (!reducedMotion()) minuteur = window.setInterval(() => (n = (n + 1) % IMAGES), 150)
        })
      })
      .catch(() => undefined)
    return () => {
      ferme = true
      clearInterval(minuteur)
      urls.forEach((u) => URL.revokeObjectURL(u))
    }
  })
</script>

{#if adresses.length}
  <!-- Toutes les images sont empilées et on n'affiche que la bonne : aucun rechargement, donc aucun clignotement. -->
  <span class="pile" style:width="{taille}px" style:height="{taille}px">
    {#each adresses as a, k (a)}<img src={a} alt="" width={taille} height={taille} style:visibility={k === n ? 'visible' : 'hidden'} />{/each}
  </span>
{:else}
  <span style:width="{taille}px" style:height="{taille}px"></span>
{/if}

<style>
  img, span { display: block; object-fit: contain; }
  .pile { position: relative; }
  .pile img { position: absolute; inset: 0; }
</style>
