// Mise en évidence des alternances dans la fiche verbe (C2). Logique pure, testée dans tests/conj.test.ts.

export interface Part { text: string; mark: boolean }

/**
 * Surligne la partie du radical qui change par rapport à la forme de référence (« noi » au présent) :
 * port / purtăm → p[o]rt ; poartă → p[oa]rtă ; pleacă / plecăm → pl[ea]că.
 * Heuristique d'affichage seulement : rien n'est surligné si la forme commence comme la référence.
 */
export function highlightAlternation(form: string, ref: string, enabled = true): Part[] {
  if (!enabled) return [{ text: form, mark: false }]
  // Préfixe « să », « nu »… : on compare le dernier mot.
  const cut = form.lastIndexOf(' ') + 1
  const head = form.slice(0, cut)
  const word = form.slice(cut)
  const r = ref.slice(ref.lastIndexOf(' ') + 1)
  let lcp = 0
  while (lcp < word.length && lcp < r.length && word[lcp] === r[lcp]) lcp++
  // Différence seulement dans la terminaison (ou forme = référence) : rien à surligner.
  if (lcp >= word.length - 1 || lcp >= r.length - 2) return [{ text: form, mark: false }]
  // Voyelle insérée (plecăm → pleacă) ou remplacée (purtăm → port) : on reprend au premier caractère commun.
  const cands = [word.indexOf(r[lcp], lcp + 1), r[lcp + 1] ? word.indexOf(r[lcp + 1], lcp + 1) : -1].filter((i) => i > lcp && i - lcp <= 3)
  const end = cands.length ? Math.min(...cands) : lcp + 1
  let start = lcp
  if (start > 0 && ['oa', 'ea', 'ia'].includes(word.slice(start - 1, start + 1))) start--
  const out: Part[] = []
  if (head || start) out.push({ text: head + word.slice(0, start), mark: false })
  out.push({ text: word.slice(start, end), mark: true })
  if (end < word.length) out.push({ text: word.slice(end), mark: false })
  return out
}
