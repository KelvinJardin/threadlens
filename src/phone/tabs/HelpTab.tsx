import { useSyncExternalStore } from 'react'
import { IcGuideChevronSmallDrillIn } from 'even-toolkit/web/icons/svg-icons'
import { MARK } from '../../glasses/screens'
import { speed } from '../../glasses/speed'
import { swipes } from '../../glasses/swipes'
import { REPO_URL, Section } from '../ui'

const GESTURES: Array<[gesture: string, does: string]> = [
  ['Swipe', 'Move through a list, scroll a thread, or go to the next dashboard card.'],
  ['Tap', 'Open or choose.'],
  ['Double tap', 'Go back. On the first page, it leaves the app.'],
  ['Tap, then hold', 'Open the menu: other pages, pin, settle, snooze, stop.'],
  ['Hold and speak', 'In a thread or a new thread, record a message. Let go to send. On the thread list, holding jumps to the top.'],
]

const BEFORE_SENDING: Array<[string, string]> = [
  ['Swipe', 'Send now.'],
  ['Tap', 'Pause. Then swipe to send, or hold to discard. After a minute it is discarded.'],
]

const MARKS: Array<[string, string]> = [
  [MARK.ask, 'Needs you: a question or an approval'],
  [MARK.run, 'Running'],
  [MARK.new, 'New reply'],
  [MARK.done, 'Done'],
  [MARK.fail, 'Failed'],
]

const PROBLEMS: Array<[string, string]> = [
  ['A machine is offline', 'Tap it under Machines, then test the connection. It says which step fails.'],
  ['A thread is missing', 'Settled and snoozed threads are hidden. So are threads on a machine that is turned off.'],
  ['Not allowed to do something', 'The machine was paired as read only, or without that permission. Pair it again with the permission on.'],
]

function Facts({ items }: { items: Array<[string, string]> }) {
  return (
    <dl className="m-0 bg-surface">
      {items.map(([term, text]) => (
        <div key={term} className="p-4">
          <dt className="text-[15px] tracking-[-0.15px]">{term}</dt>
          <dd className="mt-1 ml-0 text-[13px] text-text-dim">{text}</dd>
        </div>
      ))}
    </dl>
  )
}

/** Shows how the glasses report swipes, to tell a repeat from a second swipe. */
function SwipeCheck() {
  const reports = useSyncExternalStore(swipes.subscribe, () => swipes.reports)
  return (
    <Section label="Swipe check" note="The glasses can report one swipe twice. Thread Lens ignores a repeat, so one swipe moves one step. If a swipe you meant shows as a repeat, tell us on GitHub.">
      <ul className="m-0 list-none bg-surface p-0 py-2">
        {reports.length === 0 && <li className="px-4 py-2 text-[15px] tracking-[-0.15px]">Swipe on the glasses to see it here.</li>}
        {reports.map(r => (
          <li key={r.id} className="flex justify-between gap-4 px-4 py-2 text-[15px] tracking-[-0.15px]">
            <span>{r.way === 'up' ? 'Up' : 'Down'}{r.repeat ? ' · repeat' : ''}</span>
            <span className="text-text-dim">{r.gap === null ? 'first' : r.gap < 10_000 ? `${r.gap} ms later` : 'over 10 s later'}</span>
          </li>
        ))}
      </ul>
    </Section>
  )
}

const ms = (value: number) => (value < 1000 ? `${Math.round(value)} ms` : `${(value / 1000).toFixed(1)} s`)

/** How quickly the glasses draw, measured since the app opened. */
function SpeedCheck() {
  const { firstListMs, text, page } = useSyncExternalStore(speed.subscribe, () => speed.report)
  const kind = ({ count, total, worst }: typeof text) => (count ? `${ms(total / count)} on average, ${ms(worst)} at worst` : 'none yet')
  const rows = [['Threads shown after opening', firstListMs === null ? 'not yet' : ms(firstListMs)], ['Change some text', kind(text)], ['Draw a whole screen', kind(page)]]
  return (
    <Section label="Speed check" note="Measured on your glasses since the app opened. It stays on this phone.">
      <dl className="m-0 bg-surface py-2">
        {rows.map(([what, value]) => (
          <div key={what} className="flex justify-between gap-4 px-4 py-2 text-[15px] tracking-[-0.15px]">
            <dt>{what}</dt>
            <dd className="m-0 text-right text-text-dim">{value}</dd>
          </div>
        ))}
      </dl>
    </Section>
  )
}

/** The basics, without leaving the app: the Even app closes us when you swipe back from a website. */
export function HelpTab() {
  return (
    <>
      <Section label="On the glasses"><Facts items={GESTURES} /></Section>
      <Section label="Before a voice message sends" note="Set how long the countdown is, or turn it off, under Voice."><Facts items={BEFORE_SENDING} /></Section>
      <Section label="What the marks mean">
        <dl className="m-0 bg-surface py-2">
          {MARKS.map(([mark, text]) => (
            <div key={mark} className="flex items-center gap-4 px-4 py-2 text-[15px] tracking-[-0.15px]">
              <dt className="w-6 shrink-0 text-center">{mark}</dt>
              <dd className="m-0">{text}</dd>
            </div>
          ))}
        </dl>
      </Section>
      <Section label="If something is wrong"><Facts items={PROBLEMS} /></Section>
      <SwipeCheck />
      <SpeedCheck />
      <Section label="More" note="GitHub opens in place of Thread Lens. Swiping back from it closes the app.">
        <a href={REPO_URL} target="_blank" rel="noreferrer" className="flex items-center justify-between gap-4 bg-surface p-4 text-[15px] tracking-[-0.15px] text-text no-underline">
          Full guide and support on GitHub
          <IcGuideChevronSmallDrillIn width={24} height={24} className="shrink-0" />
        </a>
      </Section>
    </>
  )
}
