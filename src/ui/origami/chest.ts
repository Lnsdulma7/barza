// Coffres en origami, en calques empilés (animations d'ouverture, v0.43). Le couvercle est un calque à part : il se soulève,
// tremble ou s'envole. Coffre en bois (jour, série, étape), « Fer du Zmeu » (boss), brodé (fête). Halo et rayons propres à chacun.
import type { ChestLook } from '../../engine/objets'
import { BOOT_TARGET_LANG } from '../../engine/langs'
import enCorps from '../../assets/objets/coffre/en-corps.svg?url'
import enCouvercle from '../../assets/objets/coffre/en-couvercle.svg?url'
import enBossCorps from '../../assets/objets/coffre/en-boss-corps.svg?url'
import enBossCouvercle from '../../assets/objets/coffre/en-boss-couvercle.svg?url'
import enFeteCorps from '../../assets/objets/coffre/en-fete-corps.svg?url'
import enFeteCouvercle from '../../assets/objets/coffre/en-fete-couvercle.svg?url'
import esCorps from '../../assets/objets/coffre/es-corps.svg?url'
import esCouvercle from '../../assets/objets/coffre/es-couvercle.svg?url'
import esBossCorps from '../../assets/objets/coffre/es-boss-corps.svg?url'
import esBossCouvercle from '../../assets/objets/coffre/es-boss-couvercle.svg?url'
import esFeteCorps from '../../assets/objets/coffre/es-fete-corps.svg?url'
import esFeteCouvercle from '../../assets/objets/coffre/es-fete-couvercle.svg?url'
import deCorps from '../../assets/objets/coffre/de-corps.svg?url'
import deCouvercle from '../../assets/objets/coffre/de-couvercle.svg?url'
import deBossCorps from '../../assets/objets/coffre/de-boss-corps.svg?url'
import deBossCouvercle from '../../assets/objets/coffre/de-boss-couvercle.svg?url'
import deFeteCorps from '../../assets/objets/coffre/de-fete-corps.svg?url'
import deFeteCouvercle from '../../assets/objets/coffre/de-fete-couvercle.svg?url'
import itCorps from '../../assets/objets/coffre/it-corps.svg?url'
import itCouvercle from '../../assets/objets/coffre/it-couvercle.svg?url'
import itBossCorps from '../../assets/objets/coffre/it-boss-corps.svg?url'
import itBossCouvercle from '../../assets/objets/coffre/it-boss-couvercle.svg?url'
import itFeteCorps from '../../assets/objets/coffre/it-fete-corps.svg?url'
import itFeteCouvercle from '../../assets/objets/coffre/it-fete-couvercle.svg?url'
import ruCorps from '../../assets/objets/coffre/ru-corps.svg?url'
import ruCouvercle from '../../assets/objets/coffre/ru-couvercle.svg?url'
import ruBossCorps from '../../assets/objets/coffre/ru-boss-corps.svg?url'
import ruBossCouvercle from '../../assets/objets/coffre/ru-boss-couvercle.svg?url'
import ruFeteCorps from '../../assets/objets/coffre/ru-fete-corps.svg?url'
import ruFeteCouvercle from '../../assets/objets/coffre/ru-fete-couvercle.svg?url'
import plCorps from '../../assets/objets/coffre/pl-corps.svg?url'
import plCouvercle from '../../assets/objets/coffre/pl-couvercle.svg?url'
import plBossCorps from '../../assets/objets/coffre/pl-boss-corps.svg?url'
import plBossCouvercle from '../../assets/objets/coffre/pl-boss-couvercle.svg?url'
import plFeteCorps from '../../assets/objets/coffre/pl-fete-corps.svg?url'
import plFeteCouvercle from '../../assets/objets/coffre/pl-fete-couvercle.svg?url'
import ukCorps from '../../assets/objets/coffre/uk-corps.svg?url'
import ukCouvercle from '../../assets/objets/coffre/uk-couvercle.svg?url'
import ukBossCorps from '../../assets/objets/coffre/uk-boss-corps.svg?url'
import ukBossCouvercle from '../../assets/objets/coffre/uk-boss-couvercle.svg?url'
import ukFeteCorps from '../../assets/objets/coffre/uk-fete-corps.svg?url'
import ukFeteCouvercle from '../../assets/objets/coffre/uk-fete-couvercle.svg?url'
import swCorps from '../../assets/objets/coffre/sw-corps.svg?url'
import swCouvercle from '../../assets/objets/coffre/sw-couvercle.svg?url'
import swBossCorps from '../../assets/objets/coffre/sw-boss-corps.svg?url'
import swBossCouvercle from '../../assets/objets/coffre/sw-boss-couvercle.svg?url'
import swFeteCorps from '../../assets/objets/coffre/sw-fete-corps.svg?url'
import swFeteCouvercle from '../../assets/objets/coffre/sw-fete-couvercle.svg?url'
import jaCorps from '../../assets/objets/coffre/ja-corps.svg?url'
import jaCouvercle from '../../assets/objets/coffre/ja-couvercle.svg?url'
import jaBossCorps from '../../assets/objets/coffre/ja-boss-corps.svg?url'
import jaBossCouvercle from '../../assets/objets/coffre/ja-boss-couvercle.svg?url'
import jaFeteCorps from '../../assets/objets/coffre/ja-fete-corps.svg?url'
import jaFeteCouvercle from '../../assets/objets/coffre/ja-fete-couvercle.svg?url'
import koCorps from '../../assets/objets/coffre/ko-corps.svg?url'
import koCouvercle from '../../assets/objets/coffre/ko-couvercle.svg?url'
import koBossCorps from '../../assets/objets/coffre/ko-boss-corps.svg?url'
import koBossCouvercle from '../../assets/objets/coffre/ko-boss-couvercle.svg?url'
import koFeteCorps from '../../assets/objets/coffre/ko-fete-corps.svg?url'
import koFeteCouvercle from '../../assets/objets/coffre/ko-fete-couvercle.svg?url'
import elCorps from '../../assets/objets/coffre/el-corps.svg?url'
import elCouvercle from '../../assets/objets/coffre/el-couvercle.svg?url'
import elBossCorps from '../../assets/objets/coffre/el-boss-corps.svg?url'
import elBossCouvercle from '../../assets/objets/coffre/el-boss-couvercle.svg?url'
import elFeteCorps from '../../assets/objets/coffre/el-fete-corps.svg?url'
import elFeteCouvercle from '../../assets/objets/coffre/el-fete-couvercle.svg?url'
import corps from '../../assets/objets/coffre/corps.svg?url'
import couvercle from '../../assets/objets/coffre/couvercle.svg?url'
import pieces from '../../assets/objets/coffre/pieces.svg?url'
import lueur from '../../assets/objets/coffre/lueur.svg?url'
import bossCorps from '../../assets/objets/coffre/boss-corps.svg?url'
import bossCouvercle from '../../assets/objets/coffre/boss-couvercle.svg?url'
import feteCorps from '../../assets/objets/coffre/fete-corps.svg?url'
import feteCouvercle from '../../assets/objets/coffre/fete-couvercle.svg?url'
import zhCorps from '../../assets/objets/coffre/zh-corps.svg?url'
import zhCouvercle from '../../assets/objets/coffre/zh-couvercle.svg?url'
import zhBossCorps from '../../assets/objets/coffre/zh-boss-corps.svg?url'
import zhBossCouvercle from '../../assets/objets/coffre/zh-boss-couvercle.svg?no-inline'
import zhFeteCorps from '../../assets/objets/coffre/zh-fete-corps.svg?url'
import zhFeteCouvercle from '../../assets/objets/coffre/zh-fete-couvercle.svg?url'

export interface ChestImages { corps: string; couvercle: string; pieces: string; lueur: string }

/** Les calques d'un coffre, du plus bas au plus haut : lueur, corps, pièces (visibles à l'ouverture), couvercle. */
export function chestImages(look: ChestLook): ChestImages {
  if (BOOT_TARGET_LANG === 'zh') {
    if (look === 'boss') return { corps: zhBossCorps, couvercle: zhBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: zhFeteCorps, couvercle: zhFeteCouvercle, pieces, lueur }
    return { corps: zhCorps, couvercle: zhCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'sw') {
    if (look === 'boss') return { corps: swBossCorps, couvercle: swBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: swFeteCorps, couvercle: swFeteCouvercle, pieces, lueur }
    return { corps: swCorps, couvercle: swCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'ja') {
    if (look === 'boss') return { corps: jaBossCorps, couvercle: jaBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: jaFeteCorps, couvercle: jaFeteCouvercle, pieces, lueur }
    return { corps: jaCorps, couvercle: jaCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'ko') {
    if (look === 'boss') return { corps: koBossCorps, couvercle: koBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: koFeteCorps, couvercle: koFeteCouvercle, pieces, lueur }
    return { corps: koCorps, couvercle: koCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'el') {
    if (look === 'boss') return { corps: elBossCorps, couvercle: elBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: elFeteCorps, couvercle: elFeteCouvercle, pieces, lueur }
    return { corps: elCorps, couvercle: elCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'uk') {
    if (look === 'boss') return { corps: ukBossCorps, couvercle: ukBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: ukFeteCorps, couvercle: ukFeteCouvercle, pieces, lueur }
    return { corps: ukCorps, couvercle: ukCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'pl') {
    if (look === 'boss') return { corps: plBossCorps, couvercle: plBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: plFeteCorps, couvercle: plFeteCouvercle, pieces, lueur }
    return { corps: plCorps, couvercle: plCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'ru') {
    if (look === 'boss') return { corps: ruBossCorps, couvercle: ruBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: ruFeteCorps, couvercle: ruFeteCouvercle, pieces, lueur }
    return { corps: ruCorps, couvercle: ruCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'it') {
    if (look === 'boss') return { corps: itBossCorps, couvercle: itBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: itFeteCorps, couvercle: itFeteCouvercle, pieces, lueur }
    return { corps: itCorps, couvercle: itCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'de') {
    if (look === 'boss') return { corps: deBossCorps, couvercle: deBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: deFeteCorps, couvercle: deFeteCouvercle, pieces, lueur }
    return { corps: deCorps, couvercle: deCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'es') {
    if (look === 'boss') return { corps: esBossCorps, couvercle: esBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: esFeteCorps, couvercle: esFeteCouvercle, pieces, lueur }
    return { corps: esCorps, couvercle: esCouvercle, pieces, lueur }
  }
  if (BOOT_TARGET_LANG === 'en') {
    if (look === 'boss') return { corps: enBossCorps, couvercle: enBossCouvercle, pieces, lueur }
    if (look === 'fete') return { corps: enFeteCorps, couvercle: enFeteCouvercle, pieces, lueur }
    return { corps: enCorps, couvercle: enCouvercle, pieces, lueur }
  }
  if (look === 'boss') return { corps: bossCorps, couvercle: bossCouvercle, pieces, lueur }
  if (look === 'fete') return { corps: feteCorps, couvercle: feteCouvercle, pieces, lueur }
  return { corps, couvercle, pieces, lueur }
}

/** Halo et rayons de chaque coffre : or chaud pour le bois, or sur fond noir pour le fer du boss, rouge brodé pour la fête. */
export const CHEST_GLOW: Record<ChestLook, { glow: string; ray: string; ray2: string }> = {
  jour: { glow: 'rgba(233,184,114,.32)', ray: '#ffd27a', ray2: '#e9b872' },
  serie: { glow: 'rgba(233,184,114,.32)', ray: '#ffd27a', ray2: '#e9b872' },
  etape: { glow: 'rgba(233,184,114,.32)', ray: '#ffd27a', ray2: '#e9b872' },
  boss: { glow: 'rgba(242,194,48,.38)', ray: '#ffd27a', ray2: '#f2c230' },
  fete: { glow: 'rgba(239,106,92,.3)', ray: '#fff0dc', ray2: '#ef6a5c' },
}

/** Rayons de lumière en triangles de papier (18 rais, deux teintes), en SVG centré sur (0, 0). */
export function raysSvg(c1: string, c2: string, n = 18): string {
  let s = ''
  for (let i = 0; i < n; i++) {
    const k0 = (i / n) * Math.PI * 2, k1 = k0 + (Math.PI / n) * 0.9, km = (k0 + k1) / 2
    const p = (k: number) => `${(Math.cos(k) * 50).toFixed(1)},${(Math.sin(k) * 50).toFixed(1)}`
    s += `<polygon points="0,0 ${p(k0)} ${p(km)}" fill="${c1}" opacity=".5"/><polygon points="0,0 ${p(km)} ${p(k1)}" fill="${c2}" opacity=".42"/>`
  }
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true">${s}</svg>`
}

/** Plis lumineux qui s'allument sur le coffre qui va éclater (objet rare) : arêtes du couvercle et du corps. */
export const PLIS_COUVERCLE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M8,13 L20,13 L32,13 M14,10 L20,13 L26,10 M8,13 L6,20 M32,13 L34,20" fill="none" stroke="#fff6c8" stroke-width=".55" stroke-linecap="round"/></svg>'
export const PLIS_CORPS = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M7,20 L18,25 L33,20 M7,34 L18,25 L33,34 M18,25 L20,34" fill="none" stroke="#fff6c8" stroke-width=".55" stroke-linecap="round"/></svg>'
