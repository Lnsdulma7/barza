// Tintement des pièces qui tombent (lot 12) : sons originaux synthétisés, doux, un par pièce.
import { db, DEFAULT_SETTINGS } from '../../db/db'

let ctx: AudioContext | undefined

export async function coinSounds(count: number, stepMs: number, delayMs: number): Promise<void> {
  const s = { ...DEFAULT_SETTINGS, ...(await db.settings.get('me')) }
  if (!s.sounds || typeof AudioContext === 'undefined' || count <= 0) return
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') await ctx.resume().catch(() => {})
  const t0 = ctx.currentTime + delayMs / 1000
  // Au plus 8 tintements, même pour un gros tas : ça reste discret.
  const n = Math.min(count, 8)
  for (let i = 0; i < n; i++) {
    const at = t0 + (i * stepMs * (count / n)) / 1000 + 0.4
    const f = 2200 + ((i * 7919) % 5) * 140
    for (const [mult, vol] of [[1, 0.05], [2.76, 0.018]] as const) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = f * mult
      g.gain.setValueAtTime(0, at)
      g.gain.linearRampToValueAtTime(vol, at + 0.004)
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.18)
      o.connect(g).connect(ctx.destination)
      o.start(at)
      o.stop(at + 0.2)
    }
  }
}
