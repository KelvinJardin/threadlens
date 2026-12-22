import type { Fleet, FleetState } from '../../fleet'
import { BUDGETS, LIMIT_THRESHOLDS, type AlertSettings } from '../../settings'
import { Row, Section, Select, ToggleRow } from '../ui'

/** Short messages across the top of the glasses, and the spend budget. Everything here can be off. */
export function AlertsTab({ fleet, state }: { fleet: Fleet; state: FleetState }) {
  const a = state.settings.alerts
  const set = (patch: Partial<AlertSettings>) => void fleet.updateSettings({ alerts: { ...a, ...patch } })
  return (
    <>
      <Section label="Tell me on the glasses when" note="Shows in the top row for a few seconds. Tap then hold to open what it is about.">
        <ToggleRow label="A thread needs me" hint="It asks a question or wants an approval." checked={a.needsYou} onChange={needsYou => set({ needsYou })} />
        <ToggleRow label="A thread finishes" checked={a.finished} onChange={finished => set({ finished })} />
        <ToggleRow label="A thread fails" checked={a.failed} onChange={failed => set({ failed })} />
        <ToggleRow label="One of my pages is rewritten" checked={a.pageUpdated} onChange={pageUpdated => set({ pageUpdated })} />
      </Section>
      <Section label="Limits and spend" note="With several accounts, the warning waits until nearly all of them are used.">
        <Row label="Warn when a limit passes">
          <Select title="Warn when a limit passes"
            value={String(a.limitPercent)}
            options={LIMIT_THRESHOLDS.map(v => ({ value: String(v), label: v === 0 ? 'Never' : `${v}% used` }))}
            onValueChange={v => set({ limitPercent: Number(v) })}
          />
        </Row>
        <Row label="Daily budget" hint="Once today's spend reaches this, the header shows it.">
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
