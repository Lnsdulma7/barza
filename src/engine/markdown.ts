// Markdown court des leçons (G2) → HTML sûr : paragraphes, **gras**, *italique*, listes à puces, tableaux.
// Mots du glossaire : [[datif]] ou [[au datif#datif]] (libellé#clé) → bouton qui ouvre l'explication.
// Tout le texte est échappé avant la mise en forme : le contenu ne peut pas injecter de HTML.

function escape(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Renvois au glossaire : [[clé]] ou [[libellé#clé]]. */
export const TERM_RE = /\[\[([^\]#]+?)(?:#([a-z0-9-]+))?\]\]/g

/** Clés de glossaire citées dans un texte. */
export function termKeys(md: string): string[] {
  return [...md.matchAll(TERM_RE)].map((m) => m[2] ?? m[1])
}

/** Mise en forme d'une ligne : glossaire, gras puis italique (le gras peut contenir de l'italique et inversement). */
export function inline(s: string): string {
  return escape(s)
    .replace(TERM_RE, (_m, label: string, key?: string) => `<button type="button" class="term" data-term="${key ?? label}">${label}</button>`)
    .replace(/\*\*(?!\*)(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, (_m, t: string) => `<em>${t.replace(/(<[^>]*>)|(?<=\p{L}(?:<[^>]*>)*)-(?=(?:<[^>]*>)*\p{L})/gu, (_t, tag?: string) => tag ?? '\u2011')}</em>`)
    // Typographie française : pas de retour à la ligne avant ? ! : ; » ni après «.
    .replace(/ ([?!:;»])/g, '\u00a0$1')
    .replace(/« /g, '«\u00a0')
}

function cells(line: string): string[] {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim())
}

function table(lines: string[]): string {
  const rows = lines.filter((l) => !/^\s*\|?\s*:?-{2,}/.test(l))
  const [head, ...body] = rows
  const th = cells(head).map((c) => `<th>${inline(c)}</th>`).join('')
  const tr = body.map((r) => `<tr>${cells(r).map((c, i) => (i === 0 ? `<th scope="row">${inline(c)}</th>` : `<td>${inline(c)}</td>`)).join('')}</tr>`).join('')
  return `<table><thead><tr>${th}</tr></thead><tbody>${tr}</tbody></table>`
}

export function renderMarkdown(md: string): string {
  const blocks: string[] = []
  const lines = md.replace(/\r/g, '').split('\n')
  let i = 0
  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) {
      i++
    } else if (line.trim().startsWith('|')) {
      const t: string[] = []
      while (i < lines.length && lines[i].trim().startsWith('|')) t.push(lines[i++])
      blocks.push(table(t))
    } else if (/^\s*- /.test(line)) {
      const li: string[] = []
      while (i < lines.length && /^\s*- /.test(lines[i])) li.push(`<li>${inline(lines[i++].replace(/^\s*- /, ''))}</li>`)
      blocks.push(`<ul>${li.join('')}</ul>`)
    } else {
      const p: string[] = []
      while (i < lines.length && lines[i].trim() && !lines[i].trim().startsWith('|') && !/^\s*- /.test(lines[i])) p.push(lines[i++])
      blocks.push(`<p>${inline(p.join(' '))}</p>`)
    }
  }
  return blocks.join('\n')
}
