// Le lecteur commun aux scènes en images posées dans une page (Vulpita accueille, la promesse) : il charge les images, fait
// avancer l'horloge, dessine et joue les sons. La page reste utilisable tout de suite : son bouton n'attend jamais la scène.
// Animations réduites : une seule image, sans horloge ni son. Images illisibles ou trop lentes : `secours`.
import { reducedMotion } from '../fx/confetti'
import { Orchestre } from '../intro/orchestre'
import type { Repere } from '../intro/sons'
import { Pellicule } from './pellicule'
import { FPS } from './temps'

export interface OptionsFilm {
  charger: (signal: AbortSignal) => Promise<Blob[]>
  /** Numéro de l'image à l'instant `t`. */
  image: (t: number) => number
  sons: readonly Repere[]
  /** Instant montré quand les animations sont réduites. */
  fixe: number
  /** Images décodées gardées en mémoire : au moins la plus longue boucle et l'avance. */
  gardees: number
  /** Attente maximale des images, en millisecondes (4 s sans précision). */
  attente?: number
}

/** Images décodées d'avance. */
const AVANCE = 8
/** Attente maximale des images. */
const ATTENTE_MAX = 4000

export class Film {
  /** L'horloge de la scène, en secondes ; `null` tant que les images ne sont pas prêtes. */
  horloge = $state<number | null>(null)
  secours = $state(false)
  readonly fixe = reducedMotion()

  private pellicule: Pellicule | undefined
  private orchestre: Orchestre
  private dessinee = -1

  constructor(private options: OptionsFilm) {
    this.orchestre = new Orchestre(this.fixe ? [] : options.sons)
  }

  /** L'instant à montrer. Sans animation, ou sans images, la scène est déjà à sa fin. */
  get instant(): number {
    return this.fixe || this.secours ? this.options.fixe : (this.horloge ?? 0)
  }

  /** Un toucher passe à l'instant `t`. */
  aller(t: number): void {
    if (this.horloge === null || this.fixe) return
    this.horloge = t
    this.orchestre.avancer(t, true)
  }

  /** À rendre par `onMount` : lance la scène sur la toile et rend de quoi l'arrêter. */
  monter(toile: HTMLCanvasElement): () => void {
    let ferme = false
    let trame = 0
    const chargement = new AbortController()
    const abandonner = (err: unknown) => {
      if (ferme || this.horloge !== null) return
      console.error('Scène : images indisponibles', err)
      this.secours = true
      chargement.abort()
    }
    const limite = setTimeout(() => abandonner(new Error('Images trop longues à venir')), this.options.attente ?? ATTENTE_MAX)

    const lancer = async () => {
      const pellicule = new Pellicule(await this.options.charger(chargement.signal), this.options.gardees)
      this.pellicule = pellicule
      await pellicule.preparer(this.options.image(this.instant))
      clearTimeout(limite)
      if (ferme || this.secours) return pellicule.fermer()
      let avant = performance.now()
      this.horloge = this.instant
      const tic = (maintenant: number) => {
        // Pas plus de 0,1 s à la fois : au retour d'une autre appli, la scène reprend où elle en était.
        this.horloge = (this.horloge ?? 0) + Math.min(0.1, (maintenant - avant) / 1000)
        avant = maintenant
        this.orchestre.avancer(this.horloge)
        this.dessiner(toile)
        trame = requestAnimationFrame(tic)
      }
      if (this.fixe) this.dessiner(toile)
      else trame = requestAnimationFrame(tic)
    }
    lancer().catch(abandonner)

    return () => {
      ferme = true
      chargement.abort()
      clearTimeout(limite)
      cancelAnimationFrame(trame)
      this.orchestre.fermer()
      this.pellicule?.fermer()
    }
  }

  private dessiner(toile: HTMLCanvasElement): void {
    const { image } = this.options
    if (!this.fixe) for (let k = 0; k <= AVANCE; k++) this.pellicule?.prevoir(image(this.instant + k / FPS))
    const numero = image(this.instant)
    const dessin = this.pellicule?.image(numero)
    const ctx = toile.getContext('2d')
    if (!dessin || !ctx || numero === this.dessinee) return
    ctx.clearRect(0, 0, toile.width, toile.height)
    ctx.drawImage(dessin, 0, 0, toile.width, toile.height)
    this.dessinee = numero
  }
}
