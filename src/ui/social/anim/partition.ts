// Une « partition » : les animations d'une scène, des évènements à un instant donné et des réglages image par image.
export interface Partition {
  racine: HTMLElement
  duree: number
  animations: Animation[]
  evenements: { t: number; fait: boolean; agir: () => void }[]
  images: ((t: number) => void)[]
  $: (s: string) => HTMLElement | null
  $$: (s: string) => HTMLElement[]
  an: (el: Element | null, etapes: Keyframe[], debut: number, duree: number, easing?: string, plus?: KeyframeAnimationOptions) => void
  a: (t: number, agir: () => void) => void
  image: (f: (t: number) => void) => void
  /** Ce qu'il faut retirer de la page quand la scène est quittée (confettis, ornements). */
  ajouter: (el: Element, parent?: Element) => void
  ajouts: Element[]
}

export const RESSORT = 'cubic-bezier(.3,1.7,.5,1)'
export const SORTIE = 'cubic-bezier(.16,1,.3,1)'
export const CHUTE = 'cubic-bezier(.55,0,.9,.5)'

export function partition(racine: HTMLElement): Partition {
  const p: Partition = {
    racine,
    duree: 0,
    animations: [],
    evenements: [],
    images: [],
    ajouts: [],
    $: (s) => racine.querySelector<HTMLElement>(s),
    $$: (s) => [...racine.querySelectorAll<HTMLElement>(s)],
    an(el, etapes, debut, duree, easing = 'ease-out', plus = {}) {
      if (el) p.animations.push(el.animate(etapes, { delay: debut, duration: duree, easing, fill: 'both', ...plus }))
    },
    a: (t, agir) => void p.evenements.push({ t, fait: false, agir }),
    image: (f) => void p.images.push(f),
    ajouter(el, parent = racine) {
      parent.append(el)
      p.ajouts.push(el)
    },
  }
  return p
}

/** Centre d'un élément, dans les coordonnées de la scène. */
export function centre(p: Partition, el: Element): [number, number] {
  const r0 = p.racine.getBoundingClientRect()
  const r = el.getBoundingClientRect()
  return [r.left - r0.left + r.width / 2, r.top - r0.top + r.height / 2]
}
