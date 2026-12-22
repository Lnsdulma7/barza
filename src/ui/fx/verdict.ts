// Arrivée du bandeau de verdict (v0.138) : sur un « juste » simple, le bandeau arrive d'un coup
// et laisse échapper une gerbe d'éclats de papier par son bord haut. Partout ailleurs (presque, faux,
// abandon, excellent), on garde l'arrivée d'origine du thème (`bandeau-in`).
import { eclatPourClasses } from '../../engine/verdict-fx'
import { boomBurst } from './boom'
import { reducedMotion } from './confetti'

/** Papier du verdict juste : vert de la bonne réponse, ocre et papier crème. */
const PAPIER = [
  ['#8ae66a', '#47a832'],
  ['#ffd84a', '#e0a516'],
  ['#fffdf8', '#d6ccbb'],
] as const

/** Gerbe d'éclats le long du bord haut du bandeau. */
function gerbe(node: HTMLElement): void {
  const r = node.getBoundingClientRect()
  if (!r.width) return
  for (let i = 0; i < 3; i++) {
    boomBurst({ x: r.left + r.width * (0.22 + i * 0.28), y: r.top + 2 }, { n: 11, sp: 4.5, up: 3.4, life: 56, cols: PAPIER })
  }
}

/**
 * Action Svelte à poser sur le bandeau de verdict (`.feedback` ou `.panel`).
 * Elle ne fait rien si le bandeau n'est pas un « juste » simple, ni si l'utilisateur
 * a demandé moins d'animations.
 */
export function eclatVerdict(node: HTMLElement) {
  if (reducedMotion() || !eclatPourClasses(node.classList)) return
  node.style.animation = 'none' // remplace `bandeau-in` le temps de cette arrivée
  node.animate(
    [
      { transform: 'translateY(30px)', opacity: 0 },
      { transform: 'translateY(-4px)', opacity: 1, offset: 0.6 },
      { transform: 'none', opacity: 1 },
    ],
    { duration: 320, easing: 'cubic-bezier(.2,1.2,.3,1)' },
  )
  const t = setTimeout(() => gerbe(node), 300)
  return { destroy: () => clearTimeout(t) }
}
