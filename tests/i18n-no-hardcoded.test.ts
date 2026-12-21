// Cliquet « plus de français en dur » : les écrans listés ici ont leurs textes dans le catalogue (src/i18n/fr/).
// Un texte écrit directement dans le gabarit ou dans un attribut (aria-label, title, alt, placeholder) fait échouer le test.
// Ajouter un fichier à la liste quand on l'a extrait ; ne jamais en retirer.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'

const EXTRACTED = ['src/ui/TabBar.svelte', 'src/ui/screens/Accueil.svelte']

/** Gabarit d'un fichier Svelte : tout sauf <script> et <style>, commentaires HTML et SVG retirés. */
function template(src: string): string {
  return src
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
}

/** Remplace chaque expression `{…}` (accolades imbriquées comprises) par `{}` : un `>` y est un opérateur, pas une balise. */
function stripExpressions(src: string): string {
  let out = ''
  let depth = 0
  for (const ch of src) {
    if (ch === '{') { if (depth++ === 0) out += '{}' }
    else if (ch === '}') depth = Math.max(0, depth - 1)
    else if (depth === 0) out += ch
  }
  return out
}

/** Textes écrits en dur : nœuds de texte avec au moins 2 lettres de suite, et attributs d'accessibilité littéraux. */
export function hardcodedTexts(src: string): string[] {
  const tpl = stripExpressions(template(src))
  const found: string[] = []
  for (const m of tpl.matchAll(/>([^<>{}]*)(?=<|\{)/g)) {
    if (/\p{L}{2,}/u.test(m[1])) found.push(m[1].trim())
  }
  for (const m of tpl.matchAll(/\b(?:aria-label|title|alt|placeholder)="([^"{}]*)"/g)) {
    if (/\p{L}{2,}/u.test(m[1])) found.push(m[1])
  }
  return found
}

describe('français en dur', () => {
  it('le détecteur voit un texte dans le gabarit et dans un attribut', () => {
    expect(hardcodedTexts('<span>Bonjour</span>')).toEqual(['Bonjour'])
    expect(hardcodedTexts('<button aria-label="Fermer">×</button>')).toEqual(['Fermer'])
    expect(hardcodedTexts('<span>{t("nav.accueil")}</span><b>{n}</b>')).toEqual([])
  })

  for (const file of EXTRACTED) {
    it(`${file} n'a plus de texte en dur`, () => {
      expect(hardcodedTexts(readFileSync(file, 'utf8'))).toEqual([])
    })
  }
})
