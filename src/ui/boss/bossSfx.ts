// Sons des écus du boss (Web Audio, générés ; coupés si l'interrupteur « Sons » l'est). Chacun double le son de
// la réponse (juste, presque, faux) d'un timbre de métal.
import type { BossHit } from '../../engine/boss-fight'
import { buzz, synthOut } from '../sfx'

/** Choc de métal : plusieurs partiels inharmoniques qui s'éteignent, plus un bref bruit d'impact. */
function clang(S: NonNullable<Awaited<ReturnType<typeof synthOut>>>, big: boolean): void {
  const { c, out, rv } = S
  const t0 = c.currentTime + 0.02
  const parts = big ? [330, 736, 1186, 1718, 2195] : [784, 1633, 2490]
  const level = big ? 0.2 : 0.12
  parts.forEach((f, i) => {
    const o = c.createOscillator()
    const g = c.createGain()
    o.frequency.value = f
    g.gain.setValueAtTime(0.0001, t0)
    g.gain.exponentialRampToValueAtTime(level / (i + 1), t0 + 0.005)
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + (big ? 0.9 : 0.4) / (1 + i * 0.4))
    o.connect(g)
    g.connect(out)
    g.connect(rv)
    o.start(t0)
    o.stop(t0 + 1)
  })
  const len = Math.floor(c.sampleRate * (big ? 0.3 : 0.08))
  const buf = c.createBuffer(1, len, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, big ? 2.2 : 4)
  const n = c.createBufferSource()
  const bp = c.createBiquadFilter()
  const ng = c.createGain()
  bp.type = 'bandpass'
  bp.frequency.value = big ? 2600 : 4200
  ng.gain.value = big ? 0.25 : 0.14
  n.buffer = buf
  n.connect(bp)
  bp.connect(ng)
  ng.connect(out)
  n.start(t0)
}

/** Bourdonnement court : l'écu vibre mais tient. */
function bzzt(S: NonNullable<Awaited<ReturnType<typeof synthOut>>>): void {
  const { c, out } = S
  const t0 = c.currentTime + 0.02
  const o = c.createOscillator()
  const g = c.createGain()
  o.type = 'sawtooth'
  o.frequency.setValueAtTime(190, t0)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(0.06, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.35)
  const lp = c.createBiquadFilter()
  lp.type = 'lowpass'
  lp.frequency.value = 900
  o.connect(lp)
  lp.connect(g)
  g.connect(out)
  o.start(t0)
  o.stop(t0 + 0.4)
}

/** Son et vibration d'un coup porté au boss. Les vibrations suivent leur interrupteur (buzz). */
export async function bossHitFeedback(hit: BossHit, wasLastShield = false): Promise<void> {
  if (hit === 'rien') return
  if (hit === 'ecu-brise') void buzz(wasLastShield ? [40, 30, 90] : [40, 30, 50])
  else if (hit === 'ecu-vibre') void buzz([25, 20, 25, 20, 25])
  else void buzz([35])
  const S = await synthOut()
  if (!S) return
  try {
    if (hit === 'ecu-brise') clang(S, true)
    else if (hit === 'ecu-vibre') bzzt(S)
    else clang(S, false)
  } catch {
    // Audio indisponible : on reste silencieux.
  }
}
