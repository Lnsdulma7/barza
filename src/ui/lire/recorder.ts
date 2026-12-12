// Micro local pour le shadowing (v0.16.2) : MediaRecorder + niveau en direct (Web Audio). Rien ne sort du téléphone.
import { SHADOW_MAX_MS } from '../../engine/histoires'

export interface Take { blob: Blob; levels: number[]; ms: number }
export type MicError = 'refuse' | 'absent' | 'autre'

export function canRecord(): boolean {
  return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof MediaRecorder !== 'undefined'
}

function pickMime(): string | undefined {
  for (const m of ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'])
    if (MediaRecorder.isTypeSupported?.(m)) return m
  return undefined
}

export function micError(e: unknown): MicError {
  const n = (e as { name?: string })?.name
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'refuse'
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'absent'
  return 'autre'
}

/**
 * Démarre un essai. `onLevel` reçoit le niveau (0-1) environ 12 fois par seconde. `stop()` arrête
 * (aussi appelé tout seul après 15 s) ; `result` donne l'audio et la suite des niveaux.
 * Lève une erreur (voir `micError`) si le micro est refusé ou absent.
 */
export async function startRecording(onLevel: (v: number) => void, maxMs = SHADOW_MAX_MS): Promise<{ stop: () => void; result: Promise<Take> }> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
  const mime = pickMime()
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
  const chunks: Blob[] = []
  const levels: number[] = []
  const t0 = Date.now()

  let ctx: AudioContext | undefined
  let timer: ReturnType<typeof setInterval> | undefined
  try {
    ctx = new AudioContext()
    const an = ctx.createAnalyser()
    an.fftSize = 1024
    ctx.createMediaStreamSource(stream).connect(an)
    const buf = new Uint8Array(an.fftSize)
    timer = setInterval(() => {
      an.getByteTimeDomainData(buf)
      let sum = 0
      for (const b of buf) sum += ((b - 128) / 128) ** 2
      const v = Math.min(1, Math.sqrt(sum / buf.length) * 4)
      levels.push(v)
      onLevel(v)
    }, 80)
  } catch {
    // Sans Web Audio : on enregistre quand même, sans silhouette.
  }

  rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }
  const result = new Promise<Take>((resolve) => {
    rec.onstop = () => {
      if (timer) clearInterval(timer)
      ctx?.close().catch(() => {})
      stream.getTracks().forEach((t) => t.stop())
      resolve({ blob: new Blob(chunks, { type: rec.mimeType || mime || 'audio/webm' }), levels, ms: Date.now() - t0 })
    }
  })
  const auto = setTimeout(() => stop(), maxMs)
  function stop() {
    clearTimeout(auto)
    if (rec.state !== 'inactive') rec.stop()
  }
  rec.start()
  return { stop, result }
}

/** Lit un enregistrement ; renvoie une fonction pour l'arrêter. `onEnd` est appelé à la fin ou à l'arrêt. */
export function playBlob(blob: Blob, onEnd: () => void): () => void {
  const url = URL.createObjectURL(blob)
  const a = new Audio(url)
  let done = false
  const end = () => {
    if (done) return
    done = true
    a.pause()
    URL.revokeObjectURL(url)
    onEnd()
  }
  a.onended = end
  a.onerror = end
  a.play().catch(end)
  return end
}
