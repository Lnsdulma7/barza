// Moment de la journée pour la scène de l'accueil : jour, crépuscule du matin (aube), crépuscule du soir, nuit.
// Calé sur le lever et le coucher du soleil à Chișinău (calcul hors-ligne, sans réseau) et sur l'heure affichée
// par le téléphone : les heures de lever et de coucher sont exprimées à l'heure de Moldavie, puis comparées
// à l'heure murale du téléphone (en France comme en Moldavie, l'écart de fuseau et de longitude se compense à peu près).
export type Moment = 'jour' | 'aube' | 'soir' | 'nuit'

const LAT = 47.01
const LON = 28.86
const RAD = Math.PI / 180

/** Lever et coucher du soleil à Chișinău, en minutes depuis minuit UTC (algorithme NOAA simplifié). */
export function sunMinutesUtc(date: Date): { rise: number; set: number } {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0)
  const day = Math.floor((Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) - start) / 86400000)
  const g = ((2 * Math.PI) / 365) * (day - 1)
  const eqtime = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g))
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g)
  const cosHa = Math.cos(90.833 * RAD) / (Math.cos(LAT * RAD) * Math.cos(decl)) - Math.tan(LAT * RAD) * Math.tan(decl)
  const ha = Math.acos(Math.max(-1, Math.min(1, cosHa))) / RAD
  return { rise: 720 - 4 * (LON + ha) - eqtime, set: 720 - 4 * (LON - ha) - eqtime }
}

/** Décalage de Moldavie (EET/EEST) en minutes pour une date : heure d'été entre le dernier dimanche de mars et d'octobre (règle de l'UE). */
export function moldovaOffsetMinutes(date: Date): number {
  const y = date.getUTCFullYear()
  const lastSunday = (month: number) => {
    const d = new Date(Date.UTC(y, month + 1, 0, 1, 0))
    d.setUTCDate(d.getUTCDate() - d.getUTCDay())
    return d.getTime()
  }
  const t = date.getTime()
  return t >= lastSunday(2) && t < lastSunday(9) ? 180 : 120
}

/** Lever et coucher à l'heure de Moldavie, en minutes depuis minuit. */
export function sunMinutesMoldova(date: Date): { rise: number; set: number } {
  const { rise, set } = sunMinutesUtc(date)
  const off = moldovaOffsetMinutes(date)
  const wrap = (m: number) => ((m % 1440) + 1440) % 1440
  return { rise: wrap(rise + off), set: wrap(set + off) }
}

/** Fenêtres (en minutes) autour du lever et du coucher. */
const AUBE_AVANT = 50
const AUBE_APRES = 40
const SOIR_AVANT = 70
const SOIR_APRES = 40

/** Moment de la journée d'après l'heure du téléphone. */
export function momentAt(date: Date = new Date()): Moment {
  const { rise, set } = sunMinutesMoldova(date)
  const m = date.getHours() * 60 + date.getMinutes()
  if (m >= rise - AUBE_AVANT && m < rise + AUBE_APRES) return 'aube'
  if (m >= rise + AUBE_APRES && m < set - SOIR_AVANT) return 'jour'
  if (m >= set - SOIR_AVANT && m < set + SOIR_APRES) return 'soir'
  return 'nuit'
}
