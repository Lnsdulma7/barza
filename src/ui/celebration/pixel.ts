// Coffres en pixel art, en deux calques (couvercle et corps) pour que le couvercle puisse se soulever.
// Coffre en bois : celui du lot 15 (validé). Coffre de boss « Fer du Zmeu » : choisi par Léo le 2026-12-16.
import type { ChestLook } from '../../engine/objets'

const W = 16
const fix = (rows: string[]) => rows.map((r) => (r + '.'.repeat(W)).slice(0, W))

const BOIS_LID = fix(['', '..aaaaaaaaaaaa..', '.abccccccccccba.', '.abccccccccccba.', '.adddddddddddda.'])
const BOIS_BODY = fix(['.aaaaaaaaaaaaaa.', '.abccccddccccba.', '.abcccdaadcccba.', '.abccccddccccba.', '.adddddddddddda.', '.abccccccccccba.', '.aaaaaaaaaaaaaa.'])
const BOIS_PAL = { a: '#24160f', b: '#8a5a3a', c: '#b07a4a', d: '#e9b872' }

const FER_LID = fix(['..e..........e..', '..aaaaaaaaaaaa..', '.adcccccccccccda', '.adcbccccccbcda.', '.adddddddddddda.'])
const FER_BODY = fix(['.aaaaaaaaaaaaaa.', '.adcccgggggccda.', '.adccghhhggccda.', '.adcccgggggccda.', '.adddddddddddda.', '.adcbccccccbcda.', '.aaaaaaaaaaaaaa.', '.aa..........aa.'])
const FER_PAL = { a: '#060505', b: '#1f1a1c', c: '#3a3134', d: '#f2c230', g: '#d81b3c', h: '#ffb3c0', e: '#e9e0d0' }

// Coffre de fête brodé (v0.37, choisi par Léo le 2026-12-17) : crème, point de croix rouge et noir, fermoir doré, sans médaillon.
const BRODE_LID = fix(['', '..aaaaaaaaaaaa..', '.aWWWWWWWWWWWWa.', '.aWRWWRWWRWWRWa.', '.aRkRRkRRkRRkRa.'])
const BRODE_BODY = fix(['.aaaaaaaaaaaaaa.', '.aWWWWWWWWWWWWa.', '.aWRWRWYYWRWRWa.', '.aRWkWRYYRWkWRa.', '.aWRWRWWWWRWRWa.', '.aWWWWWWWWWWWWa.', '.aaaaaaaaaaaaaa.'])
const BRODE_PAL = { a: '#24160f', W: '#efe3cf', R: '#c4402f', k: '#24160f', Y: '#f2c230' }

function layer(rows: string[], pal: Record<string, string>, offset: number, top: number, cls: string): string {
  let r = ''
  rows.forEach((row, y) => [...row].forEach((c, x) => { if (pal[c]) r += `<rect x="${x}" y="${y + offset}" width="1.04" height="1.04" fill="${pal[c]}"/>` }))
  return `<svg class="px ${cls}" viewBox="0 -${top} 16 16" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`
}

/** Les deux calques d'un coffre (couvercle puis corps), prêts à être posés l'un sur l'autre. */
export function chestLayers(look: ChestLook): { lid: string; body: string } {
  if (look === 'boss') return { lid: layer(FER_LID, FER_PAL, 0, 1, 'lid'), body: layer(FER_BODY, FER_PAL, FER_LID.length, 1, 'body') }
  if (look === 'fete') return { lid: layer(BRODE_LID, BRODE_PAL, 0, 2, 'lid'), body: layer(BRODE_BODY, BRODE_PAL, BRODE_LID.length, 2, 'body') }
  return { lid: layer(BOIS_LID, BOIS_PAL, 0, 2, 'lid'), body: layer(BOIS_BODY, BOIS_PAL, BOIS_LID.length, 2, 'body') }
}

/** Halo et rayons de chaque coffre : or chaud pour le bois, or sur fond noir pour le fer du boss. */
export const CHEST_GLOW: Record<ChestLook, { glow: string; ray: string }> = {
  jour: { glow: 'rgba(233,184,114,.32)', ray: 'rgba(255,214,120,.22)' },
  serie: { glow: 'rgba(233,184,114,.32)', ray: 'rgba(255,214,120,.22)' },
  etape: { glow: 'rgba(233,184,114,.32)', ray: 'rgba(255,214,120,.22)' },
  boss: { glow: 'rgba(242,194,48,.38)', ray: 'rgba(255,214,120,.2)' },
  fete: { glow: 'rgba(239,106,92,.3)', ray: 'rgba(255,240,220,.2)' },
}
