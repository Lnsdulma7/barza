// Images d'une scène calculée dans Blender : un seul fichier (les WebP bout à bout), découpé puis décodé au fil de l'eau.

/** Découpe le fichier en images. */
export function decouper(donnees: ArrayBuffer, tailles: readonly number[]): Blob[] {
  if (donnees.byteLength !== tailles.reduce((a, b) => a + b, 0)) throw new Error('Images de la scène incomplètes')
  let debut = 0
  return tailles.map((taille) => {
    const image = new Blob([donnees.slice(debut, debut + taille)], { type: 'image/webp' })
    debut += taille
    return image
  })
}

export async function chargerPaquet(url: string, tailles: readonly number[], signal?: AbortSignal): Promise<Blob[]> {
  const reponse = await fetch(url, { signal })
  if (!reponse.ok) throw new Error(`Images de la scène : ${reponse.status}`)
  return decouper(await reponse.arrayBuffer(), tailles)
}

/** Nombre d'images décodées gardées en mémoire, sauf demande contraire (environ 2 Mo chacune). */
const GARDEES = 60

/** Décode les images un peu avant leur passage et libère les plus anciennes. */
export class Pellicule {
  private pretes = new Map<number, ImageBitmap>()
  private enCours = new Map<number, Promise<void>>()
  private ferme = false

  constructor(private blobs: Blob[], private gardees = GARDEES) {}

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
      if (this.pretes.size <= this.gardees) return
      this.pretes.delete(i)
      image.close()
    }
  }
}
