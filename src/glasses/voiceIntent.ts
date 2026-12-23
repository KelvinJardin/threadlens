/**
 * Plain spoken words turned into choices, so the glasses work hands-free: "approve" or "deny" on an
 * approval, and "in <project>, ..." at the start of a new thread.
 */

/** Lower case, letters and digits only, single spaces; "don't" stays one word. */
export const normalize = (text: string) => text.toLowerCase().replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()

const list = (words: string) => new Set(words.split(' '))
const YES = list('yes yeah yep yup ok okay sure')
const ALLOW = list('approve approved allow allowed accept accepted confirm confirmed ahead do run proceed')
const NO = list('no nope nah')
const DENY = list('deny denied decline declined reject rejected refuse disallow disapprove cancel stop')
const NOT = list('not dont never cannot cant')
const SESSION = list('session always every')
const FILLER = list('please thanks thank you i it that this the one command change request go for now just once from on time')
const KNOWN = [YES, ALLOW, NO, DENY, NOT, SESSION, FILLER]

type Option = { decision: string; label: string }

const isNo = (o: Option) => /decline|cancel|deny|reject/i.test(o.decision) || /^(deny|decline|cancel|no|don.?t)\b/i.test(o.label)
/** Allows more than this one request, so it needs to be asked for in words. */
const isBroad = (o: Option) => /session|always|again|every|similar|rule|amend|policy/i.test(`${o.decision} ${o.label}`)

/**
 * The approval option the words choose, or null when they are unclear. Saying an option's own label picks
 * it. Otherwise every word must be part of a plain yes or no: "yes, but use yarn" or "okay, let me think"
 * is not consent, and "don't allow" is a no. "Session" or "always" picks the option that lasts.
 */
export function approvalFromWords(text: string, options: Option[]): string | null {
  const said = normalize(text)
  if (!said) return null
  const exact = options.find(o => normalize(o.label) === said)
  if (exact) return exact.decision
  const words = said.split(' ')
  if (!words.every(w => KNOWN.some(set => set.has(w)))) return null
  const any = (set: Set<string>) => words.some(w => set.has(w))
  const deny = options.find(isNo)?.decision ?? null
  if (any(NOT)) {
    // "Don't allow it" and "no, don't" are a no. "Don't cancel", "yes, don't stop" and "not sure" are neither.
    return any(DENY) || any(YES) || !(any(ALLOW) || any(NO)) ? null : deny
  }
  if (any(NO) || any(DENY)) return any(YES) || any(ALLOW) ? null : deny
  if (!any(YES) && !any(ALLOW)) return null
  const allow = options.filter(o => !isNo(o))
  const lasting = allow.find(o => /session|always/i.test(`${o.decision} ${o.label}`))
  if (any(SESSION) && lasting) return lasting.decision
  const once = allow.filter(o => !isBroad(o))
  return once.length === 1 ? once[0].decision : null
}

/** Ways a project's name may come out of speech to text: "g2-apps" as "g2 apps" or "g2apps". */
function spoken(title: string): string[] {
  const words = normalize(title)
  return [...new Set([words, words.replace(/ /g, '')])].filter(Boolean)
}

const LEAD = /^(?:(?:please )?(?:start |make |open |create )?(?:a )?new (?:task|thread|chat) )?(?:in|for|on|inside) (?:the )?(?:project )?/

/**
 * "In g2 apps, add dark mode" → the g2-apps project and "add dark mode". The project must come first,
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
      // Word by word, so "g2 apps" also matches when spoken as "g2apps", and the reverse.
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
