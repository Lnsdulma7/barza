// Images de la scène d'intro : un seul fichier (scripts/intro-scene/paquet.py), chargé au premier lancement seulement
// et laissé hors du cache hors-ligne (l'extension .bin n'y entre pas, voir vite.config.ts).
import paquetUrl from '../../assets/intro/barza.bin?url'
import paquet from '../../assets/intro/barza.json'
import type { Segments } from './deroule'

export const SEGMENTS = paquet.segments as unknown as Segments

export interface ImagesIntro { ombre: Blob; barza: Blob[] }

/** Découpe le fichier en images, l'ombre en premier. */
export function decouper(donnees: ArrayBuffer, tailles: readonly number[]): ImagesIntro {
  if (donnees.byteLength !== tailles.reduce((a, b) => a + b, 0)) throw new Error('Images de la scène incomplètes')
  let debut = 0
  const images = tailles.map((taille) => {
    const image = new Blob([donnees.slice(debut, debut + taille)], { type: 'image/webp' })
    debut += taille
    return image
  })
  return { ombre: images[0], barza: images.slice(1) }
}

export async function chargerImages(signal: AbortSignal): Promise<ImagesIntro> {
  const reponse = await fetch(paquetUrl, { signal })
  if (!reponse.ok) throw new Error(`Images de l’intro : ${reponse.status}`)
  return decouper(await reponse.arrayBuffer(), paquet.tailles)
}

/** Nombre d'images décodées gardées en mémoire (640 × 640, environ 1,6 Mo chacune). */
const GARDEES = 60

/** Décode les images un peu avant leur passage et libère les plus anciennes. */
export class Pellicule {
  private pretes = new Map<number, ImageBitmap>()
  private enCours = new Map<number, Promise<void>>()
  private ferme = false

  constructor(private blobs: Blob[]) {}

  /** Décode d'avance ; une image illisible est retentée au passage suivant, Barza garde sa pose en attendant. */
  prevoir(i: number): void {
    this.preparer(i).catch(() => undefined)
  }

  /** Prépare une image ; la promesse est tenue quand elle peut être dessinée. */
  preparer(i: number): Promise<void> {
    if (!this.blobs[i]) return Promise.resolve()
    const prete = this.pretes.get(i)
    if (prete) {
      // Remise en fin de file : les images d'une boucle ne sont pas libérées pendant qu'elle tourne.
      this.pretes.delete(i)
      this.pretes.set(i, prete)
      return Promise.resolve()
    }
    let promesse = this.enCours.get(i)
    if (!promesse) {
      promesse = createImageBitmap(this.blobs[i])
        .then((image) => {
          if (this.ferme) return image.close()
          this.pretes.set(i, image)
          this.liberer()
        })
        .finally(() => this.enCours.delete(i))
      this.enCours.set(i, promesse)
    }
    return promesse
  }

  image(i: number): ImageBitmap | undefined {
    return this.pretes.get(i)
  }

  fermer() {
    this.ferme = true
    for (const image of this.pretes.values()) image.close()
    this.pretes.clear()
  }

  private liberer() {
    for (const [i, image] of this.pretes) {
      if (this.pretes.size <= GARDEES) return
      this.pretes.delete(i)
      image.close()
    }
  }
}
