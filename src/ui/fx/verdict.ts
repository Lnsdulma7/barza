// Arrivée du bandeau de verdict (v0.140) : sur un « juste » simple, le bandeau arrive d'un coup
// et laisse échapper une gerbe d'éclats de papier par son bord haut. Partout ailleurs (presque, faux,
// abandon, excellent), on garde l'arrivée d'origine du thème (`bandeau-in`).
import { boomBurst } from './boom'
import { reducedMotion } from './confetti'

/** Papier du verdict juste : le vert de la bonne réponse domine (deux nuances sur quatre),
 * l'ocre de la maison et un papier crème dont la face ombrée reste lisible sur le thème Ivoire. */
const PAPIER = [
  ['#8ae66a', '#47a832'],
  ['#58b83f', '#2f7a28'],
  ['#ffd84a', '#e0a516'],
  ['#fffdf8', '#a99a80'],
] as const

/** Points de départ répartis sur toute la largeur du bord haut : une ligne d'éclats, pas trois bouquets. */
const POINTS = 8

/**
 * Gerbe d'éclats le long du bord haut du bandeau. `up` dépasse la vitesse radiale maximale
 * (`sp` × 1,1) : tous les éclats s'élancent vers le haut, hors du bandeau, avant de retomber.
 */
function gerbe(node: HTMLElement): void {
  const r = node.getBoundingClientRect()
  if (!r.width) return
  const pas = 0.9 / POINTS
  for (let i = 0; i < POINTS; i++) {
    const x = r.left + r.width * (0.05 + (i + Math.random()) * pas)
    boomBurst({ x, y: r.top + 2 }, { n: 5, sp: 2.2, up: 4.6, life: 56, cols: PAPIER })
  }
}

/**
 * Action Svelte à poser sur le bandeau de verdict (`.feedback` ou `.panel`) :
 * `use:eclatVerdict={eclatPourTon(title?.tone ?? verdict)}`. Chaque écran dit lui-même
 * si c'est un « juste » simple, car la couleur du bandeau ne suffit pas à le savoir.
 * Ne fait rien sinon, ni si l'utilisateur a demandé moins d'animations.
 */
export function eclatVerdict(node: HTMLElement, juste: boolean) {
  if (!juste || reducedMotion()) return
  node.style.animation = 'none' // remplace `bandeau-in` le temps de cette arrivée
  node.animate(
    [
      { transform: 'translateY(30px)', opacity: 0 },
      { transform: 'translateY(-4px)', opacity: 1, offset: 0.6 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 320, easing: 'cubic-bezier(.2,1.2,.3,1)' },
  )
  // Le titre se pose juste après, comme sur la planche validée.
  node.querySelector('.v-title, .panel-top')?.animate(
    [{ transform: 'scale(.94)' }, { transform: 'none' }],
    { duration: 300, delay: 220, easing: 'cubic-bezier(.3,1.5,.4,1)' },
  )
  const t = setTimeout(() => gerbe(node), 300)
  return { destroy: () => clearTimeout(t) }
}
