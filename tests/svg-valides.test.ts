// Un SVG mal fermé s'affiche comme une image cassée (les 4 dessins du Płanetnik, v0.299.0) : chaque balise ouverte doit être refermée.
import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'

const BALISE = /<(\/?)([a-zA-Z][\w:-]*)((?:\s+[\w:-]+="[^"<]*")*)\s*(\/?)>/g

function erreurSvg(brut: string): string | undefined {
  const svg = brut.replace(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>/g, '').trim()
  if (!svg.startsWith('<svg')) return 'ne commence pas par <svg'
  if (/&(?!(?:[a-z]+|#\w+);)/.test(svg)) return '& non échappé'
  // Tout « < » qui reste vient d'une balise mal écrite (guillemet oublié, par exemple).
  if (svg.replace(BALISE, '').includes('<')) return 'balise mal écrite'
  const pile: string[] = []
  for (const [, ferme, nom, attributs, auto] of svg.matchAll(BALISE)) {
    const noms = [...attributs.matchAll(/([\w:-]+)="/g)].map((m) => m[1])
    if (new Set(noms).size < noms.length) return `attribut en double dans <${nom}>`
    if (auto) continue
    if (!ferme) pile.push(nom)
    else if (pile.pop() !== nom) return `</${nom}> inattendu`
  }
  return pile.length ? `<${pile[pile.length - 1]}> jamais fermé` : undefined
}

describe('dessins de l’app', () => {
  it('tous les SVG sont bien fermés', () => {
    const fichiers = readdirSync('src/assets', { recursive: true, encoding: 'utf8' }).filter((f) => f.endsWith('.svg'))
    expect(fichiers.length).toBeGreaterThan(1000)
    expect(fichiers.map((f) => [f, erreurSvg(readFileSync(`src/assets/${f}`, 'utf8'))]).filter(([, e]) => e)).toEqual([])
  })
  it('repère un groupe oublié, un guillemet manquant et un fichier vide', () => {
    expect(erreurSvg('<svg><g><path d="M0,0"/></svg>')).toBe('</svg> inattendu')
    expect(erreurSvg('<svg><path d="M0,0/></svg>')).toBe('balise mal écrite')
    expect(erreurSvg('')).toBeTruthy()
  })
})
