// Une question ne doit jamais contenir la réponse attendue (demande du 2026-12-16).
// Cette fonction sert à deux endroits : les moteurs d'exercices (pour écarter une phrase qui trahirait le mot
// à trouver) et tests/no-leak.test.ts (qui échoue si une question générée révèle sa réponse).

/** Mots du texte : minuscules, sans diacritique ni ponctuation (« Mămăliga » → « mamaliga »). */
export function plainWords(s: string): string[] {
  return s
    .normalize('NFC')
    .replace(/[şŞ]/g, 'ș')
    .replace(/[ţŢ]/g, 'ț')
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
}

/**
 * La réponse (mot ou expression roumaine) apparaît-elle dans le texte affiché ?
 * - l'expression entière (« a semăna » dans « ressembler : a semăna cu… ») ;
 * - ou, pour une réponse de 1 à 3 mots, un de ses mots de 5 lettres et plus (« a se mărita » → « mărita ») ;
 * - une phrase entière (4 mots et plus) ne se reconnaît qu'à sa forme complète ;
 * - les mots courts (articles, « cu », « se »…) ne comptent pas : ils existent aussi en français ;
 * - une réponse chiffrée (« 10 lei ») ou un nom propre dans la réponse (« lui Andrei ») ne comptent pas non plus.
 */
export function revealsAnswer(text: string, answer: string): boolean {
  if (/\d/.test(answer)) return false
  const raw = answer.replace(/^\s*a\s+/i, '').trim().split(/\s+/)
  // Noms propres : majuscule en milieu de réponse (« lui Andrei »).
  const names = new Set(raw.slice(1).filter((w) => /^\p{Lu}/u.test(w)).flatMap(plainWords))
  const a = plainWords(raw.join(' ')).filter((w) => !names.has(w))
  if (!a.length) return false
  const t = plainWords(text)
  if (a.join(' ').length >= 3 && ` ${t.join(' ')} `.includes(` ${a.join(' ')} `)) return true
  if (a.length >= 4) return false
  return a.some((w) => w.length >= 5 && t.includes(w))
}
