import type { Fleet, FleetState } from '../../fleet'
import { BUDGETS, LIMIT_THRESHOLDS, type AlertSettings, type NotifySettings } from '../../settings'
import { Row, Section, Select, ToggleRow } from '../ui'

/** Quiet-hour choices: every half hour. */
const TIMES = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

/** Pop-ups the widget bridge sends through the Even app, so they show while this app is closed. */
function PopUps({ fleet, state }: { fleet: Fleet; state: FleetState }) {
  const n = state.settings.notify
  const setN = (patch: Partial<NotifySettings>) => void fleet.updateSettings({ notify: { ...n, ...patch } })
  const quiet = Boolean(n.quietFrom && n.quietTo && n.quietFrom !== n.quietTo)
  return (
    <Section label="Glasses pop-ups" note="Sent by the widget bridge, even when this app is closed. They need the widget key (under Display) and glasses notifications for this app turned on in the Even app. Even holds them while an Even Hub app is open on the glasses.">
      <ToggleRow label="Any thread asks me something" hint="A question or an approval, in any thread, pinned or not." checked={n.asking} onChange={asking => setN({ asking })} />
      <ToggleRow label="A pinned thread finishes" hint="It is ready for your next message." checked={n.finishedPinned} onChange={finishedPinned => setN({ finishedPinned })} />
      <Row label="A thread fails">
        <Select title="A thread fails"
          value={n.failed}
          options={[{ value: 'pinned', label: 'Pinned threads' }, { value: 'all', label: 'Any thread' }, { value: 'off', label: 'Never' }]}
          onValueChange={v => setN({ failed: v as NotifySettings['failed'] })}
        />
      </Row>
      <Row label="A limit passes">
        <Select title="A limit passes"
          value={String(n.limitPercent)}
          options={LIMIT_THRESHOLDS.map(v => ({ value: String(v), label: v === 0 ? 'Never' : `${v}% used` }))}
          onValueChange={v => setN({ limitPercent: Number(v) })}
        />
      </Row>
      <ToggleRow label="Today's spend passes my budget" hint={state.settings.dailyBudget ? `Budget: $${state.settings.dailyBudget} a day.` : 'Set a daily budget below first.'} checked={n.overBudget} onChange={overBudget => setN({ overBudget })} />
      <Row label="The pop-up shows">
        <Select title="The pop-up shows"
          value={n.detail}
          options={[{ value: 'name', label: 'The thread name only' }, { value: 'summary', label: 'The name and a short summary' }]}
          onValueChange={v => setN({ detail: v as NotifySettings['detail'] })}
        />
      </Row>
      <ToggleRow label="Quiet hours" hint="No pop-ups in this time. Questions still waiting show when it ends." checked={quiet} onChange={on => setN(on ? { quietFrom: '22:00', quietTo: '07:00' } : { quietFrom: '', quietTo: '' })} />
      {quiet && (
        <>
          <Row label="From">
            <Select title="From" value={n.quietFrom} options={TIMES.map(t => ({ value: t, label: t }))} onValueChange={quietFrom => setN({ quietFrom })} />
          </Row>
          <Row label="To">
            <Select title="To" value={n.quietTo} options={TIMES.map(t => ({ value: t, label: t }))} onValueChange={quietTo => setN({ quietTo })} />
          </Row>
        </>
      )}
    </Section>
  )
}

/** Short messages across the top of the glasses, pop-ups, and the spend budget. Everything here can be off. */
export function AlertsTab({ fleet, state }: { fleet: Fleet; state: FleetState }) {
  const a = state.settings.alerts
  const set = (patch: Partial<AlertSettings>) => void fleet.updateSettings({ alerts: { ...a, ...patch } })
  return (
    <>
      {/* Like the widget key: only builds made with a bridge address can receive them. */}
      {import.meta.env.VITE_WIDGET_ENDPOINT && <PopUps fleet={fleet} state={state} />}
      <Section label="Tell me on the glasses when" note="Shows in the top row for a few seconds, or the bottom row on the dashboard. Tap then hold to open what it is about.">
        <ToggleRow label="A thread needs me" hint="It asks a question or wants an approval." checked={a.needsYou} onChange={needsYou => set({ needsYou })} />
        <ToggleRow label="A thread finishes" checked={a.finished} onChange={finished => set({ finished })} />
        <ToggleRow label="A thread fails" checked={a.failed} onChange={failed => set({ failed })} />
        <ToggleRow label="One of my pages is rewritten" checked={a.pageUpdated} onChange={pageUpdated => set({ pageUpdated })} />
        <ToggleRow label="Open on what needs me" hint="When the app opens on the glasses, go straight to a question or approval that waits on you." checked={a.openOnAsk} onChange={openOnAsk => set({ openOnAsk })} />
      </Section>
      <Section label="Limits and spend" note="Accounts behind a proxy count together, so the warning waits until nearly all are used. Otherwise each machine’s account is judged by itself.">
        <Row label="Warn when a limit passes">
          <Select title="Warn when a limit passes"
            value={String(a.limitPercent)}
            options={LIMIT_THRESHOLDS.map(v => ({ value: String(v), label: v === 0 ? 'Never' : `${v}% used` }))}
            onValueChange={v => set({ limitPercent: Number(v) })}
          />
        </Row>
        <Row label="Daily budget" hint="Once today's spend reaches this, the top row shows it.">
          <Select title="Daily budget"
            value={String(state.settings.dailyBudget)}
            options={BUDGETS.map(v => ({ value: String(v), label: v === 0 ? 'No budget' : `$${v} a day` }))}
            onValueChange={v => void fleet.updateSettings({ dailyBudget: Number(v) })}
          />
        </Row>
      </Section>
    </>
  )
}
