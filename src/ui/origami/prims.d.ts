// Types des primitives origami (prims.js, généré par scripts/origami/gen.mjs).
export type Pt = [number, number]
export type Pt3 = [number, number, number]
export function f1(n: number): number
export function hx(h: string): [number, number, number]
export function toh(a: number[]): string
export function mix(a: string, b: string, t: number): string
export function P(pts: Pt[] | Pt3[]): string
export function rng(seed: number): () => number
export function ell(cx: number, cy: number, rx: number, ry: number, rot: number, n: number, a0?: number): Pt[]
export function leafPts(b: Pt, t: Pt, w: number, k?: number): { s1: Pt; s2: Pt; nx: number; ny: number; l: number }
export const LT: [number, number, number]
export function lam(a: Pt3, b: Pt3, c: Pt3): number
export function shade(c: string, f: number): string
/** Facette triangulaire (points 3D, z = hauteur), teinte selon la lumière. */
export function tri(c: string, a: Pt3, b: Pt3, d: Pt3, k?: number): string
/** Pyramide à facettes sur un contour, sommet A à la hauteur h. */
export function blob(c: string, pts: Pt[], A: Pt, h: number, seed: number, k?: number): string
/** Feuille pliée en deux facettes, de la base b à la pointe t. */
export function oLeaf(c: string, b: Pt, t: Pt, w: number): string
/** Bande pliée le long d'une ligne brisée. */
export function oStrip(c: string, pts: Pt[], w: number): string
