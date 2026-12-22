import type { PendingRequest } from '../t3/activity'
import { isMissing } from '../t3/insights'
import { isBusy } from '../t3/pinned'
import type { PinnedThread } from '../t3/types'
import { charWidth, fitWidth, SAFETY_PX, textWidth } from './font'
import { limitsText, meter, money, nextRun, requestSummary, todaySpend, until, type PageMachine } from './pages'
import { age, MARK } from './screens'

/** The dashboard is a stack of cards, one at a time: what needs you, every machine, then each machine. */
export const NEEDS = 'needs'
export const ALL = 'all'

export const CARD_ROWS = 8

/** A line of a card: `right` sits against the right edge. */
export interface CardLine { left: string; right?: string; tone?: 'bright' | 'dim' }

export interface CardInput {
  threads: PinnedThread[]
  machines: PageMachine[]
  now: number
  step: (t: PinnedThread) => string | null
  request: (t: PinnedThread) => PendingRequest | null
}

export const asks = (threads: PinnedThread[]) => threads.filter(t => t.needsInput || t.status === 'waiting')
const running = (threads: PinnedThread[]) => threads.filter(t => isBusy(t.status) && !t.needsInput && t.status !== 'waiting')

/** The cards there are now. With one machine, its own card already says everything `ALL` would. */
export function cardIds({ threads, machines }: Pick<CardInput, 'threads' | 'machines'>): string[] {
  return [...(asks(threads).length ? [NEEDS] : []), ...(machines.length === 1 ? [] : [ALL]), ...machines.map(m => m.id)]
}

/** What stays beside every card. Spend is left out when no machine reports it. */
export function sideLines({ threads, machines }: Pick<CardInput, 'threads' | 'machines'>, budget: number): string[] {
  const spent = todaySpend(machines)
  return [
    `${MARK.ask} ${asks(threads).length} waiting`, `${MARK.run} ${running(threads).length} running`,
    ...(spent === null ? [] : [budget > 0 ? `${money(spent)}/${budget}` : `${money(spent)} today`]),
  ]
}

/** What is waiting, two rows each. `cursor` is the highlighted one, or null before you start choosing. */
function needsCard({ threads, machines, request }: CardInput, cursor: number | null): CardLine[] {
  const waiting = asks(threads)
  const room = Math.floor((CARD_ROWS - 1) / 2)
  const start = Math.max(0, Math.min((cursor ?? 0) - room + 1, waiting.length - room))
  return [
    { left: 'Needs you', right: waiting.length > room ? `${(cursor ?? 0) + 1} of ${waiting.length}` : '', tone: cursor === null ? 'bright' : undefined },
    ...waiting.slice(start, start + room).flatMap((t, i): CardLine[] => {
      const tone = cursor === null ? undefined : start + i === cursor ? 'bright' : 'dim'
      return [
        { left: `${MARK.ask} ${t.title}`, right: machines.length > 1 ? t.machineLabel : '', tone },
        { left: `    ${requestSummary(request(t)) || 'Open it to answer'}`, tone },
      ]
    }),
  ]
}

const percent = (n: number | null) => (n === null ? '?' : `${Math.round(n * 100)}%`)

function allCard({ threads, machines, now }: CardInput): CardLine[] {
  if (!machines.length) return [{ left: 'All machines', tone: 'bright' }, { left: 'Every machine is turned off.' }]
  const limits = limitsText(machines)
  const next = nextRun(machines)
  const foot: CardLine[] = [
    ...(limits ? [{ left: limits, tone: 'dim' as const }] : []),
    ...(next ? [{ left: `Next run: ${next.title}`, right: `in ${until(next.nextRunAt, now)}`, tone: 'dim' as const }] : []),
  ]
  const room = CARD_ROWS - 1 - foot.length
  const shown = machines.length > room ? machines.slice(0, room - 1) : machines
  const rows = shown.map((m): CardLine => {
    const mine = threads.filter(t => t.machineId === m.id)
    const host = m.insights.host
    const counts = [
      asks(mine).length ? `${MARK.ask} ${asks(mine).length}` : '',
      running(mine).length ? `${MARK.run} ${running(mine).length}` : '',
      host && !isMissing(host) ? `CPU ${percent(host.cpu)}` : '',
    ].filter(Boolean).join('   ')
    return { left: `${m.online ? MARK.new : MARK.done} ${m.label}`, right: m.online ? counts || 'quiet' : 'offline' }
  })
  if (shown.length < machines.length) rows.push({ left: `  ${machines.length - shown.length} more: swipe`, tone: 'dim' })
  return withFoot([{ left: 'All machines', tone: 'bright' }, ...rows], foot)
}

function machineCard({ threads, now, step }: CardInput, machine: PageMachine, route: string): CardLine[] {
  if (!machine.online) return [{ left: machine.label, right: 'offline', tone: 'bright' }, { left: "Can't reach it right now." }, { left: 'It comes back by itself when it is up.', tone: 'dim' }]
  const mine = threads.filter(t => t.machineId === machine.id)
  const { host } = machine.insights
  const spent = todaySpend([machine])
  // This machine's own accounts: another machine may use the same provider with a different one.
  const limits = limitsText([machine])
  const next = nextRun([machine])
  const ram = host && !isMissing(host) ? host.usedMemoryBytes / host.totalMemoryBytes : 0
  const foot: CardLine[] = [
    ...(host && !isMissing(host) ? [{ left: `CPU ${meter((host.cpu ?? 0) * 100, 4)} ${percent(host.cpu)}`, right: `RAM ${meter(ram * 100, 4)} ${percent(ram)}` }] : []),
    ...(limits ? [{ left: limits, tone: 'dim' as const }] : []),
    ...(next ? [{ left: `Next run: ${next.title}`, right: `in ${until(next.nextRunAt, now)}`, tone: 'dim' as const }] : []),
  ]
  const active: CardLine[] = [
    ...asks(mine).map((t): CardLine => ({ left: `${MARK.ask} ${t.title}`, right: 'needs you', tone: 'bright' })),
    ...running(mine).map((t): CardLine => ({ left: `${MARK.run} ${[t.title, step(t)].filter(Boolean).join(' · ')}`, right: t.runStartedAt ? age(t.runStartedAt, now) : '' })),
  ]
  const room = CARD_ROWS - 1 - foot.length
  const shown = active.length > room ? [...active.slice(0, room - 1), { left: `    ${active.length - room + 1} more`, tone: 'dim' as const }] : active
  return withFoot([
    { left: machine.label, right: [route, spent === null ? '' : `${money(spent)} today`].filter(Boolean).join(' · '), tone: 'bright' },
    ...(shown.length ? shown : [{ left: 'Nothing running.' }]),
  ], foot)
}

/** Puts `foot` at the bottom of the card, whatever room is above it. */
const withFoot = (top: CardLine[], foot: CardLine[]): CardLine[] =>
  [...top, ...Array.from({ length: Math.max(0, CARD_ROWS - top.length - foot.length) }, () => ({ left: '' })), ...foot]

export function cardLines(id: string, input: CardInput, cursor: number | null, route: (machineId: string) => string): CardLine[] {
  if (id === NEEDS) return needsCard(input, cursor)
  const machine = input.machines.find(m => m.id === id)
  return machine ? machineCard(input, machine, route(id)) : allCard(input)
}

/** Cuts text that is too wide. What fits keeps its spacing, which `fitWidth` would close up. */
const cut = (text: string, px: number) => (textWidth(text) <= px - SAFETY_PX ? text : text.match(/^ */)![0] + fitWidth(text.trimStart(), px - textWidth(text.match(/^ */)![0])))

/** One text line `px` wide: the left part is cut to leave room for the right part. */
export function spread({ left, right = '' }: CardLine, px: number): string {
  if (!right) return cut(left, px)
  const space = charWidth(' ')
  const end = cut(right, Math.floor(px / 2))
  const start = cut(left, px - textWidth(end) - 2 * space)
  return start + ' '.repeat(Math.max(1, Math.floor((px - SAFETY_PX - textWidth(start) - textWidth(end)) / space))) + end
}

/** A small dot under the middle of the big one. */
const SMALL_DOT = ' '.repeat(Math.round((textWidth(MARK.new) - textWidth('·')) / 2 / charWidth(' '))) + '·'

/** Your place in the stack, top to bottom, centred on the card. */
export function cardDots(count: number, at: number, rows: number): string {
  if (count < 2) return ''
  const shown = Math.min(count, rows)
  const first = Math.max(0, Math.min(at - Math.floor(shown / 2), count - shown))
  return '\n'.repeat(Math.floor((rows - shown) / 2)) + Array.from({ length: shown }, (_, i) => (first + i === at ? MARK.new : SMALL_DOT)).join('\n')
}
