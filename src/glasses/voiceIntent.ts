/** Lower case, letters and digits only, single spaces; "bob's" stays one word. */
const normalize = (text: string) => text.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

/** Ways a project's name may come out of speech to text: "web-app" as "web app" or "webapp". */
function spoken(title: string): string[] {
  const words = normalize(title)
  return [...new Set([words, words.replace(/ /g, '')])].filter(Boolean)
}

const LEAD = /^(?:(?:please )?(?:start |make |open |create )?(?:a )?new (?:task|thread|chat) )?(?:in|for|on|inside) (?:the )?(?:project )?/

/**
 * "In web app, add dark mode" → the web-app project and "add dark mode". The project must come first,
 * after "in", "for" or "on" (optionally "new task in ..."); the longest matching name wins. Null when
 * no project is named, so the words are sent as they are.
 */
export function projectFromWords<P extends { id: string; title: string }>(text: string, projects: P[]): { project: P; rest: string } | null {
  // Each word with where it ends in the original text, so the rest keeps its case and punctuation.
  const tokens = [...text.matchAll(/[a-z0-9]+/gi)].map(m => ({ word: m[0].toLowerCase(), end: (m.index ?? 0) + m[0].length }))
  const lead = LEAD.exec(tokens.map(t => t.word).join(' '))
  if (!lead) return null
  const skip = lead[0].trim() ? lead[0].trim().split(' ').length : 0
  const words = tokens.slice(skip).map(t => t.word)
  let best: { project: P; used: number } | null = null
  for (const project of projects) {
    for (const name of spoken(project.title)) {
      // Word by word, so "web app" also matches when spoken as "webapp", and the reverse.
      for (let n = 1; n <= Math.min(words.length, 6); n++) {
        const head = words.slice(0, n)
        if ((head.join(' ') === name || head.join('') === name) && (!best || n > best.used)) best = { project, used: n }
      }
    }
  }
  if (!best) return null
  const rest = trimLead(text.slice(tokens[skip + best.used - 1].end))
  return rest ? { project: best.project, rest } : null
}

/** "project, add dark mode" → "add dark mode": drop a leftover "project" and joining punctuation. */
function trimLead(text: string) {
  return text.replace(/^[\s,.:;-]*(?:project\b)?[\s,.:;-]*/i, '').trim()
}
