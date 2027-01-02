// Médaille frappée (forme T3, CHOISIE par Léo le 2026-12-19) : médaille ronde à facettes de métal pliées, cordon
// rouge et blanc (mărțișor), effigie entièrement en métal et en relief, losanges gravés en bordure. Le nombre de
// losanges sous l'effigie dit le palier (1, 2, 3) sans compter sur la couleur. L'or porte un reflet qui passe.
// Dessin calculé (aucune image en plus) ; les filtres et dégradés sont partagés dans un <svg> caché du document.
import { PALIER_FR, type Palier, type TropheeDef } from '../../engine/trophees'
import { bossSprite, allySprite } from '../voyage/assets'
import { vulpita, jeuIcon } from '../minijeu/assets'
import { objetIcon } from '../coeurs/store'
import { cigogneUrl } from '../cigogne-url'

const named = (m: Record<string, string>) => Object.fromEntries(Object.entries(m).map(([k, v]) => [k.replace(/^.*\/|\.svg$/g, ''), v]))
const ICONES = named(import.meta.glob('../../assets/icones/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<string, string>)

type Metal = 'lk' | 'br' | 'ar' | 'or'
const TK: Metal[] = ['lk', 'br', 'ar', 'or']
const MET: Record<Metal, [string, string, string]> = {
  lk: ['#9a9184', '#cfc6b8', '#ece6db'],
  br: ['#6e3f1c', '#b0703a', '#f2b884'],
  ar: ['#5f6672', '#aab2bc', '#f6f9fc'],
  or: ['#8a5d0e', '#d9a527', '#fff0a6'],
}

/**
 * Cadrage d'effigie par boss anglais : `s` = zoom, (cx, cy) = le point du dessin (80 × 90) placé au centre de la médaille.
 * Les boss roumains gardent le cadrage d'origine (dessin entier, zoom 1). Table du fil de maquettes (planche des trophées anglais).
 */
export interface Cadrage { s: number; cx: number; cy: number }
export const CADRAGE_EN: Record<string, Cadrage> = {
  gogmagog: { s: 1.25, cx: 40, cy: 33 }, herne: { s: 1.05, cx: 40, cy: 36 }, puck: { s: 1.1, cx: 40, cy: 36 }, jenny: { s: 1.35, cx: 40, cy: 34 },
  worm: { s: 0.88, cx: 40, cy: 52 }, zennor: { s: 0.8, cx: 40, cy: 48 }, barghest: { s: 1.25, cx: 42, cy: 38 }, cailleach: { s: 1.0, cx: 40, cy: 38 },
  kelpie: { s: 1.25, cx: 44, cy: 32 }, afanc: { s: 1.2, cx: 42, cy: 36 }, brownie: { s: 1.1, cx: 40, cy: 42 }, knocker: { s: 1.1, cx: 40, cy: 40 },
  selkie: { s: 1.0, cx: 40, cy: 44 }, greenman: { s: 0.95, cx: 40, cy: 40 }, boggart: { s: 1.15, cx: 40, cy: 40 }, grendel: { s: 1.0, cx: 38, cy: 38 },
}
/** Cadrage d'effigie des boss espagnols (planche des trophées espagnols, figée). */
export const CADRAGE_ES: Record<string, Cadrage> = {
  perez: { s: 1.05, cx: 38, cy: 38 }, palo: { s: 0.88, cx: 38, cy: 42 }, tarasca: { s: 0.8, cx: 40, cy: 50 }, arnau: { s: 0.82, cx: 40, cy: 42 }, berrugon: { s: 1.1, cx: 36, cy: 32 }, mari: { s: 0.86, cx: 40, cy: 48 }, ojancanu: { s: 0.84, cx: 43, cy: 43 }, compana: { s: 0.84, cx: 40, cy: 42 }, trasgu: { s: 0.86, cx: 41, cy: 44 }, nassos: { s: 0.74, cx: 37, cy: 43 }, encantada: { s: 0.95, cx: 40, cy: 46 }, cuelebre: { s: 0.85, cx: 40, cy: 44 }, garoe: { s: 0.85, cx: 40, cy: 42 }, serrana: { s: 0.88, cx: 47, cy: 40 }, gamusino: { s: 0.84, cx: 40, cy: 45 }, meiga: { s: 0.8, cx: 43, cy: 50 },
}
/** Cadrage d'effigie des boss allemands (planche des trophées allemands, figée le 2026-12-24). */
export const CADRAGE_DE: Record<string, Cadrage> = {
  musikanten: { s: 0.74, cx: 37, cy: 40 }, ratten: { s: 0.92, cx: 41, cy: 38 }, hexe: { s: 0.86, cx: 41, cy: 38 }, holle: { s: 0.84, cx: 40, cy: 36 }, krabat: { s: 0.92, cx: 41, cy: 37 }, michel: { s: 0.86, cx: 41, cy: 38 }, wolper: { s: 0.84, cx: 40, cy: 36 }, watzmann: { s: 0.84, cx: 41, cy: 41 }, till: { s: 0.88, cx: 41, cy: 39 }, mittag: { s: 0.92, cx: 41, cy: 42 }, heinzel: { s: 0.9, cx: 41, cy: 38 }, igel: { s: 0.84, cx: 40, cy: 47 }, loreley: { s: 0.88, cx: 40, cy: 45 }, klabauter: { s: 0.9, cx: 40, cy: 36 }, butt: { s: 0.84, cx: 40, cy: 43 }, krapp: { s: 0.86, cx: 40, cy: 41 },
}
/** Cadrage d'effigie des boss italiens (planche des trophées italiens, figée le 2026-12-24). */
export const CADRAGE_IT: Record<string, Cadrage> = {
  arlecchino: { s: 0.92, cx: 42, cy: 41 }, laurino: { s: 0.86, cx: 41, cy: 41 }, befana: { s: 0.84, cx: 43, cy: 41 }, pasquino: { s: 0.86, cx: 40, cy: 42 }, pulcinella: { s: 0.86, cx: 42, cy: 38 }, jana: { s: 0.88, cx: 41, cy: 43 }, liotru: { s: 0.84, cx: 38, cy: 43 }, colapesce: { s: 0.82, cx: 40, cy: 37 }, badalisc: { s: 0.78, cx: 40, cy: 40 }, gatto: { s: 0.86, cx: 41, cy: 40 }, marabbecca: { s: 0.88, cx: 40, cy: 45 }, anguana: { s: 0.88, cx: 41, cy: 43 }, giufa: { s: 0.88, cx: 40, cy: 41 }, mbriana: { s: 0.86, cx: 40, cy: 39 }, salvadego: { s: 0.84, cx: 41, cy: 41 }, linchetto: { s: 0.84, cx: 41, cy: 39 },
}
/** Cadrage d'effigie des boss russes (planche des trophées russes, figée le 2026-12-24). */
export const CADRAGE_RU: Record<string, Cadrage> = {
  kot: { s: 0.88, cx: 39, cy: 42 }, morskoy: { s: 0.84, cx: 41, cy: 39 }, yaga: { s: 0.84, cx: 40, cy: 35 }, snegurka: { s: 0.88, cx: 42, cy: 41 }, jar: { s: 0.82, cx: 40, cy: 38 }, khoziaika: { s: 0.88, cx: 41, cy: 41 }, byk: { s: 0.72, cx: 36, cy: 40 }, kochtchei: { s: 0.88, cx: 41, cy: 38 }, leshi: { s: 0.84, cx: 40, cy: 40 }, domovoi: { s: 0.86, cx: 40, cy: 44 }, kikimora: { s: 0.86, cx: 43, cy: 41 }, morozko: { s: 0.84, cx: 42, cy: 38 }, kolobok: { s: 0.994, cx: 40, cy: 49.4 }, liagouchka: { s: 0.86, cx: 41, cy: 41 }, emelia: { s: 0.82, cx: 40, cy: 42 }, shurale: { s: 0.86, cx: 38, cy: 40 },
}
/** Cadrage d'effigie des boss polonais (planche des trophées polonais, 2026-12-29). */
export const CADRAGE_PL: Record<string, Cadrage> = {
  smok: { s: 0.8, cx: 41, cy: 44 }, bazyliszek: { s: 0.82, cx: 40, cy: 44 }, koziolki: { s: 0.84, cx: 40, cy: 48 }, poludnica: { s: 0.84, cx: 41, cy: 46 }, stolem: { s: 0.76, cx: 40, cy: 38 }, liczyrzepa: { s: 0.82, cx: 40, cy: 42 }, skarbnik: { s: 0.84, cx: 40, cy: 43 }, twardowski: { s: 0.84, cx: 41, cy: 44 }, klobuk: { s: 0.8, cx: 40, cy: 45 }, kaczka: { s: 0.84, cx: 41, cy: 44 }, krasnoludek: { s: 0.84, cx: 41, cy: 42 }, goplana: { s: 0.82, cx: 41, cy: 43 }, flisak: { s: 0.86, cx: 42, cy: 46 }, planetnik: { s: 0.82, cx: 41, cy: 39 }, bebok: { s: 0.82, cx: 40, cy: 46 }, licho: { s: 0.82, cx: 41, cy: 43 },
}
/** Cadrage d'effigie des boss ukrainiens (planche des objets ukrainiens, 2026-12-30 : cadrage uniforme). */
export const CADRAGE_UK: Record<string, Cadrage> = {
  lysagora: { s: 0.82, cx: 40, cy: 44 }, mavka: { s: 0.82, cx: 40, cy: 44 }, vovkulak: { s: 0.82, cx: 40, cy: 44 }, chuhaister: { s: 0.82, cx: 40, cy: 44 }, molfar: { s: 0.82, cx: 40, cy: 44 }, vodianyk: { s: 0.82, cx: 40, cy: 44 }, rusalka: { s: 0.82, cx: 40, cy: 44 }, zmiy: { s: 0.82, cx: 40, cy: 44 }, rukavychka: { s: 0.82, cx: 40, cy: 44 }, lisovyk: { s: 0.82, cx: 40, cy: 44 }, kotyhoroshko: { s: 0.82, cx: 40, cy: 44 }, mykyta: { s: 0.82, cx: 40, cy: 44 }, kotsky: { s: 0.82, cx: 40, cy: 44 }, ivasyk: { s: 0.82, cx: 40, cy: 44 }, shchedryk: { s: 0.82, cx: 40, cy: 44 }, sova: { s: 0.82, cx: 40, cy: 44 }
}
/** Cadrage d'effigie des boss grecs (planche des objets grecs, 2026-12-31). */
export const CADRAGE_EL: Record<string, Cadrage> = {
  kallikantzaros: { s: 0.8, cx: 45, cy: 46 }, drakos: { s: 0.8, cx: 42, cy: 46 }, neraida: { s: 0.8, cx: 40, cy: 47 }, vrykolakas: { s: 0.8, cx: 47, cy: 45 }, stoicheio: { s: 0.76, cx: 42, cy: 49 }, lamia: { s: 0.8, cx: 41, cy: 44 }, gorgona: { s: 0.8, cx: 40, cy: 47 }, charos: { s: 0.84, cx: 40, cy: 45 }, karagiozis: { s: 0.82, cx: 42, cy: 48 }, chelona: { s: 0.92, cx: 38, cy: 58 }, martis: { s: 0.8, cx: 41, cy: 45 }, koukouvagia: { s: 0.74, cx: 38, cy: 49 }, tzitzikas: { s: 0.8, cx: 40, cy: 47 }, kavouras: { s: 0.86, cx: 39, cy: 58 }, meltemi: { s: 0.8, cx: 40, cy: 45 }, moira: { s: 0.8, cx: 40, cy: 48 }
}
/** Cadrage d'effigie des boss swahilis (planche des objets swahilis, 2026-12-31 : cadrage uniforme sauf sept boss ajustés). */
export const CADRAGE_SW: Record<string, Cadrage> = {
  zimwi: { s: 0.78, cx: 40, cy: 48.5 }, sungura: { s: 0.78, cx: 40, cy: 48.5 }, jini: { s: 0.78, cx: 40, cy: 48.5 }, nguva: { s: 0.82, cx: 44, cy: 48 }, mbuyu: { s: 0.72, cx: 40, cy: 49 }, nunda: { s: 0.76, cx: 40, cy: 52 }, joka: { s: 0.82, cx: 41, cy: 49 }, mngwa: { s: 0.78, cx: 40, cy: 48.5 }, kenge: { s: 0.78, cx: 40, cy: 48.5 }, kibwengo: { s: 0.78, cx: 40, cy: 48.5 }, kima: { s: 0.92, cx: 42, cy: 55 }, kobe: { s: 0.78, cx: 40, cy: 48.5 }, fisi: { s: 0.78, cx: 40, cy: 48.5 }, kinyonga: { s: 0.82, cx: 45, cy: 53 }, kanga: { s: 0.78, cx: 40, cy: 48.5 }, kakakuona: { s: 0.84, cx: 43, cy: 51 },
}
/** Cadrage d'effigie des boss japonais (planche des objets japonais, 2027-01-01). */
export const CADRAGE_JA: Record<string, Cadrage> = {
  tanuki: { s: 0.8, cx: 42, cy: 48 }, tengu: { s: 0.76, cx: 41, cy: 47 }, kitsune: { s: 0.74, cx: 40, cy: 46 }, kodama: { s: 0.74, cx: 40, cy: 47 }, kappa: { s: 0.8, cx: 41, cy: 49 }, nue: { s: 0.8, cx: 42, cy: 49 }, kijimuna: { s: 0.82, cx: 42, cy: 48 }, ryujin: { s: 0.74, cx: 40, cy: 42 }, nurikabe: { s: 0.76, cx: 40, cy: 48 }, chochin: { s: 0.82, cx: 41, cy: 46 }, kasa: { s: 0.78, cx: 40, cy: 46 }, bakeneko: { s: 0.78, cx: 44, cy: 47 }, rokurokubi: { s: 0.78, cx: 38, cy: 45 }, nopperabo: { s: 0.8, cx: 39, cy: 48 }, yamabiko: { s: 0.84, cx: 40, cy: 45 }, zashiki: { s: 0.86, cx: 40, cy: 52 },
}
/** Cadrage d'effigie des boss chinois (planche des objets chinois, 2027-01-01 : cadrage uniforme : le zoom 0,82 de la planche, centré 2 points plus haut dans son disque). */
export const CADRAGE_ZH: Record<string, Cadrage> = {
  nian: { s: 0.994, cx: 40, cy: 49.4 }, huli: { s: 0.994, cx: 40, cy: 49.4 }, pixiu: { s: 0.994, cx: 40, cy: 49.4 }, qilin: { s: 0.994, cx: 40, cy: 49.4 }, baisu: { s: 0.994, cx: 40, cy: 49.4 }, fenghuang: { s: 0.994, cx: 40, cy: 49.4 }, wukong: { s: 0.994, cx: 40, cy: 49.4 }, longwang: { s: 0.994, cx: 40, cy: 49.4 }, yutu: { s: 0.994, cx: 40, cy: 49.4 }, taotie: { s: 0.994, cx: 40, cy: 49.4 }, jingwei: { s: 0.994, cx: 40, cy: 49.4 }, zhulong: { s: 0.994, cx: 40, cy: 49.4 }, dapeng: { s: 0.994, cx: 40, cy: 49.4 }, tiangou: { s: 0.994, cx: 40, cy: 49.4 }, xiezhi: { s: 0.994, cx: 40, cy: 49.4 }, baize: { s: 0.994, cx: 40, cy: 49.4 },
}
/** Cadrage d'effigie des boss coréens (planche des objets coréens, 2027-01-01). */
export const CADRAGE_KO: Record<string, Cadrage> = {
  dokkaebi: { s: 0.76, cx: 42, cy: 46 }, haetae: { s: 0.76, cx: 41, cy: 46 }, gumiho: { s: 0.66, cx: 40, cy: 40 }, jangseung: { s: 0.76, cx: 40, cy: 50 }, bulgasari: { s: 0.78, cx: 40, cy: 48 }, seolmundae: { s: 0.78, cx: 41, cy: 47 }, horangi: { s: 0.8, cx: 38, cy: 48 }, imugi: { s: 0.68, cx: 41, cy: 46 }, samjok: { s: 0.76, cx: 40, cy: 48 }, dalgyal: { s: 0.72, cx: 40, cy: 50 }, bulgae: { s: 0.8, cx: 34, cy: 45 }, cheonma: { s: 0.76, cx: 38, cy: 44 }, bonghwang: { s: 0.74, cx: 40, cy: 46 }, hyeonmu: { s: 0.74, cx: 41, cy: 48 }, eoduksini: { s: 0.82, cx: 38, cy: 52 }, seongju: { s: 0.8, cx: 36, cy: 47 },
}
/** Position et taille du dessin d'une effigie dans la médaille (disque centré en 50, 66). */
export function placement(c: Cadrage | undefined, ew = 66): { x: number; y: number; w: number; h: number } {
  if (!c) return { x: 17, y: 34, w: ew, h: (ew * 90) / 80 }
  const k = (ew / 80) * c.s
  return { x: 50 - c.cx * k, y: 66 - c.cy * k, w: 80 * k, h: 90 * k }
}

/** Effigie (dessin principal) et petit objet en médaillon, selon le trophée. */
export function effigie(def: TropheeDef): { img: string; ic?: string } {
  switch (def.cat) {
    case 'super':
    case 'boss': return { img: bossSprite(def.id, 'effigie') }
    case 'jeu': return { img: vulpita('fiere'), ic: jeuIcon(def.id === 'vendange' ? 'grappe' : 'billet') }
    case 'bonus': {
      const host = ({ drum: 'nicu', placinte: 'bunica', cosuri: 'cumatra', hora: 'andrei' } as const)[def.id as 'drum'] ?? 'nicu'
      return { img: allySprite(host, 'content'), ic: def.id === 'cosuri' ? jeuIcon('panier') : undefined }
    }
  }
  const ic: Record<string, string | undefined> = {
    revanche: objetIcon('epee'), duelp: objetIcon('etincelle'), chasse: objetIcon('bouclier'),
    cle: ICONES.cadenas, nid: ICONES.nid, fetes: ICONES.martisor,
  }
  return { img: cigogneUrl(def.id === 'revanche' ? 'encourage' : 'fiere'), ic: ic[def.id] }
}

const hx = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
const mix = (a: string, b: string, t: number) => { const x = hx(a), y = hx(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
const shade = (k: Metal, t: number) => { const [d, m, l] = MET[k]; t = Math.max(0, Math.min(1, t)); return t < 0.5 ? mix(d, m, t * 2) : mix(m, l, (t - 0.5) * 2) }
type Pt = [number, number]
const P = (pts: Pt[]) => pts.map((p) => p.map((v) => +v.toFixed(2)).join(',')).join(' ')
const circ = (cx: number, cy: number, r: number, n: number, rot = 0): Pt[] => Array.from({ length: n }, (_, i) => { const a = rot + (i * 2 * Math.PI) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)] })
const C: Pt = [50, 66]
const OUT = circ(50, 66, 44, 20, -Math.PI / 2)
const INN = circ(50, 66, 35, 20, -Math.PI / 2)
const L: Pt = [-0.55, -0.83]

/** Anneau de facettes : chaque pan est éclairé selon son orientation (lumière en haut à gauche, charte origami). */
function ring(k: Metal): string {
  let s = ''
  for (let i = 0; i < OUT.length; i++) {
    const j = (i + 1) % OUT.length, o1 = OUT[i], o2 = OUT[j], i1 = INN[i], i2 = INN[j]
    let n: Pt = [o2[1] - o1[1], o1[0] - o2[0]]
    const ln = Math.hypot(n[0], n[1]); n = [n[0] / ln, n[1] / ln]
    if (n[0] * ((o1[0] + o2[0]) / 2 - C[0]) + n[1] * ((o1[1] + o2[1]) / 2 - C[1]) < 0) n = [-n[0], -n[1]]
    const t = 0.5 + 0.5 * (n[0] * L[0] + n[1] * L[1])
    s += `<polygon points="${P([o1, o2, i2])}" fill="${shade(k, t + 0.06)}"/><polygon points="${P([o1, i2, i1])}" fill="${shade(k, t - 0.1)}"/>`
  }
  return s + `<polygon points="${P(OUT)}" fill="none" stroke="${MET[k][0]}" stroke-width=".7" stroke-linejoin="round"/><polygon points="${P(INN)}" fill="none" stroke="${MET[k][2]}" stroke-opacity=".7" stroke-width=".6"/>`
}
const loz = (x: number, y: number, r: number, fill: string) => `<polygon points="${P([[x, y - r], [x + r * 0.8, y], [x, y + r], [x - r * 0.8, y]])}" fill="${fill}"/>`

let defsDone = false
/** Filtres (effigie en métal, silhouette), dégradés et découpes, une fois par document. */
export function ensureDefs(): void {
  if (defsDone || typeof document === 'undefined') return
  defsDone = true
  const rgb = (h: string) => hx(h).map((v) => (v / 255).toFixed(3))
  let d = ''
  for (const k of TK) {
    const [a, b, c] = MET[k], [A, B, Cc] = [a, b, c].map(rgb)
    d += `<filter id="trm-${k}" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values=".33 .5 .17 0 0 .33 .5 .17 0 0 .33 .5 .17 0 0 0 0 0 1 0" result="g"/><feComponentTransfer in="g" result="m"><feFuncR type="table" tableValues="${A[0]} ${B[0]} ${Cc[0]}"/><feFuncG type="table" tableValues="${A[1]} ${B[1]} ${Cc[1]}"/><feFuncB type="table" tableValues="${A[2]} ${B[2]} ${Cc[2]}"/></feComponentTransfer><feOffset in="SourceAlpha" dx=".8" dy="1" result="o"/><feFlood flood-color="${a}" flood-opacity=".9"/><feComposite in2="o" operator="in" result="sh"/><feOffset in="SourceAlpha" dx="-.6" dy="-.6" result="o2"/><feFlood flood-color="${c}"/><feComposite in2="o2" operator="in" result="hi"/><feMerge><feMergeNode in="sh"/><feMergeNode in="hi"/><feMergeNode in="m"/></feMerge></filter>`
    d += `<radialGradient id="trg-${k}" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="${b}"/><stop offset="1" stop-color="${a}"/></radialGradient>`
  }
  d += `<filter id="trsil" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 .42 0 0 0 0 .38 0 0 0 0 .34 0 0 0 .55 0"/></filter>`
  d += `<linearGradient id="trsheen" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
  d += `<clipPath id="trci"><polygon points="${P(INN)}"/></clipPath><clipPath id="trco"><polygon points="${P(OUT)}"/></clipPath>`
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true')
  svg.style.position = 'absolute'
  svg.innerHTML = `<defs>${d}</defs>`
  document.body.appendChild(svg)
}

/** La médaille en SVG (chaîne), à la largeur demandée. */
export function medaille(def: TropheeDef, p: Palier, w = 86): string {
  ensureDefs()
  const k = TK[p], on = p > 0
  const rd = on ? '#c8433d' : '#c9c0b3', wt = on ? '#f6eee2' : '#e4ddd2'
  const f = on ? `url(#trm-${k})` : 'url(#trsil)'
  const { img, ic } = effigie(def)
  let s = `<polygon points="${P([[28, -4], [45, -4], [57, 32], [40, 32]])}" fill="${rd}"/><polygon points="${P([[72, -4], [55, -4], [43, 32], [60, 32]])}" fill="${wt}"/><polygon points="${P([[55, -4], [60, -4], [49, 28], [46, 24]])}" fill="${rd}" opacity=".55"/>`
  s += `<polygon points="${P([[40, 18], [60, 18], [62, 25], [38, 25]])}" fill="${shade(k, 0.65)}" stroke="${MET[k][0]}" stroke-width=".5"/>`
  s += `<polygon points="${P(OUT)}" fill="${MET[k][0]}" transform="translate(1.2 2)" opacity=".35"/>`
  s += ring(k)
  s += `<polygon points="${P(INN)}" fill="url(#trg-${k})"/>`
  s += circ(50, 66, 39.6, 20, -Math.PI / 2 + Math.PI / 20).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r=".9" fill="${MET[k][0]}" opacity=".55"/>`).join('')
  const pl = placement(def.cat === 'boss' || def.cat === 'super' ? (CADRAGE_EN[def.id] ?? CADRAGE_ES[def.id] ?? CADRAGE_DE[def.id] ?? CADRAGE_IT[def.id] ?? CADRAGE_RU[def.id] ?? CADRAGE_PL[def.id] ?? CADRAGE_UK[def.id] ?? CADRAGE_SW[def.id] ?? CADRAGE_JA[def.id] ?? CADRAGE_ZH[def.id] ?? CADRAGE_KO[def.id] ?? CADRAGE_EL[def.id]) : undefined), ew = 66, eh = (ew * 90) / 80
  s += `<g clip-path="url(#trci)"><image href="${img}" x="${pl.x.toFixed(2)}" y="${pl.y.toFixed(2)}" width="${pl.w.toFixed(2)}" height="${pl.h.toFixed(2)}" filter="${f}"/>${ic ? `<image href="${ic}" x="${17 + ew * 0.58}" y="${34 + eh * 0.5}" width="${ew * 0.38}" height="${ew * 0.38}" filter="${f}"/>` : ''}</g>`
  for (let i = 0; i < p; i++) { const x = 50 + (i - (p - 1) / 2) * 9; s += loz(x, 96, 3.6, MET[k][0]) + loz(x, 96, 2.6, MET[k][2]) }
  if (p === 3) s += `<g clip-path="url(#trco)" style="mix-blend-mode:screen"><rect class="tr-sheen" x="-40" y="-20" width="34" height="160" fill="url(#trsheen)" transform="rotate(18 50 60)"/></g>`
  const label = `${def.nom}, ${PALIER_FR[p]}`.replace(/"/g, '&quot;')
  return `<svg viewBox="-4 -6 108 128" width="${w}" height="${Math.round((w * 128) / 108)}" role="img" aria-label="${label}">${s}</svg>`
}
