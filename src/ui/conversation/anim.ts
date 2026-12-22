// Petites aides d'animation de la conversation (Web Animations API). Animation réduite : tout se joue en 1 ms.
import { reducedMotion } from '../fx/confetti'

export const OUT = 'cubic-bezier(.2,.8,.3,1)'
/** Rebond léger : arrive un peu trop loin, puis revient. */
export const SPRING = 'cubic-bezier(.2,1.5,.4,1)'

export function play(el: Element | null | undefined, keyframes: Keyframe[], ms: number, o: KeyframeAnimationOptions = {}): Animation | undefined {
  if (!el) return undefined
  const calm = reducedMotion()
  return el.animate(keyframes, { duration: calm ? 1 : ms, easing: OUT, fill: 'both', ...o, delay: calm ? 0 : (o.delay ?? 0) })
}

/** Attente annulable : la promesse est rejetée quand `signal` est interrompu. */
export function pause(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('annulé', 'AbortError'))
    const onAbort = () => { clearTimeout(timer); reject(new DOMException('annulé', 'AbortError')) }
    const timer = setTimeout(() => { signal.removeEventListener('abort', onAbort); resolve() }, reducedMotion() ? Math.min(ms, 60) : ms)
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

export const isAbort = (e: unknown): boolean => e instanceof DOMException && e.name === 'AbortError'
