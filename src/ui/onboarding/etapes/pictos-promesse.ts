// Un picto en papier plié par promesse de l'écran 7 : il montre la situation décrite par le texte (`parcours.cap.*`).
// Dans une même bande de niveau, deux promesses n'ont jamais le même picto (tests/promesse.test.ts).
import type { Bande, Capacite } from '../../../engine/parcours'

const fichiers = import.meta.glob<string>('../../../assets/icones/parcours/*.svg', { eager: true, query: '?url', import: 'default' })

export const PICTOS: Record<Capacite, Record<Bande, string>> = {
  famille: { debut: 'main', a2: 'soleil', b1: 'bol' },
  travail: { debut: 'badge', a2: 'mallette', b1: 'tableau' },
  voyage: { debut: 'boussole', a2: 'panier', b1: 'bulles' },
  etudes: { debut: 'crayon', a2: 'livre', b1: 'chapeau' },
  installer: { debut: 'maison', a2: 'enveloppe', b1: 'calendrier' },
  culture: { debut: 'note', a2: 'micro', b1: 'clap' },
  plaisir: { debut: 'loupe', a2: 'rire', b1: 'puzzle' },
  ecoute: { debut: 'question', a2: 'casque', b1: 'casque' },
  oral: { debut: 'micro', a2: 'bulles', b1: 'megaphone' },
  lecture: { debut: 'panneau', a2: 'telephone', b1: 'journal' },
}
/** Fond de la pastille, une couleur par sujet (les mêmes que celles des raisons, écran 3). */
export const FONDS: Record<Capacite, string> = {
  famille: '#fde1d2', travail: '#dbe7f7', voyage: '#d6efe2', etudes: '#e8def8', installer: '#f8efcf', culture: '#f7e1e8', plaisir: '#fff0b8',
  ecoute: '#e8def8', oral: '#d6efe2', lecture: '#dbe7f7',
}

export const urlPicto = (nom: string): string => fichiers[`../../../assets/icones/parcours/${nom}.svg`]
