import { useEffect, useState } from 'react'
import { Input } from 'even-toolkit/web/input'
import type { Fleet, FleetState } from '../../fleet'
import { CLOCKS, DENSITIES, LIST_FIELDS, LIST_STEPS, SCROLL_BYS, type ClockFormat, type Density, type ListField, type ScrollBy } from '../../settings'
import { Row, Section, Select, ToggleRow } from '../ui'

const toggleField = (fields: ListField[], field: ListField, on: boolean): ListField[] =>
  LIST_FIELDS.map(f => f.value).filter(v => (v === field ? on : fields.includes(v)))

/** The key the G2 Dashboard widget sends to your bridge. Saved a moment after you stop typing. */
function WidgetKey({ fleet }: { fleet: Fleet }) {
  const [key, setKey] = useState<string | null>(null)
  const [saved, setSaved] = useState('')
  useEffect(() => { void fleet.widgetKey().then(k => { setKey(typed => typed ?? k); setSaved(k) }) }, [fleet])
  useEffect(() => {
    if (key === null || key.trim() === saved) return
    const timer = setTimeout(() => void fleet.setWidgetKey(key).then(() => setSaved(key.trim())), 600)
    return () => clearTimeout(timer)
  }, [fleet, key, saved])
  return (
    <Section
      label="Dashboard widget"
      note="The T3 Code widget on the glasses Dashboard reads a summary from your widget bridge (see the setup guide on GitHub). Paste the bridge's WIDGET_KEY here, then add the widget to the Dashboard in the Even app."
    >
      <div className="bg-surface px-4 py-2">
        <Input value={key ?? ''} onChange={e => setKey(e.target.value)} placeholder="Widget key" aria-label="Widget key" autoComplete="off" spellCheck={false} />
      </div>
    </Section>
  )
}

/** How the glasses look: how much fits, the clock, and what the thread list shows. */
export function DisplayTab({ fleet, state }: { fleet: Fleet; state: FleetState }) {
  const s = state.settings
  return (
    <>
      <Section label="Glasses display">
        <Row label="Density" hint="Compact removes the gaps between messages.">
          <Select title="Density" value={s.density} options={DENSITIES} onValueChange={density => void fleet.updateSettings({ density: density as Density })} />
        </Row>
        <Row label="Each swipe scrolls" hint="In threads and your own pages.">
          <Select title="Each swipe scrolls" value={s.scrollBy} options={SCROLL_BYS} onValueChange={scrollBy => void fleet.updateSettings({ scrollBy: scrollBy as ScrollBy })} />
        </Row>
        <Row label="Each swipe moves" hint="In the thread list.">
          <Select title="Each swipe moves" value={String(s.listStep)} options={LIST_STEPS.map(o => ({ ...o, value: String(o.value) }))} onValueChange={n => void fleet.updateSettings({ listStep: Number(n) })} />
        </Row>
        <Row label="Clock">
          <Select title="Clock" value={s.clock} options={CLOCKS} onValueChange={clock => void fleet.updateSettings({ clock: clock as ClockFormat })} />
        </Row>
      </Section>
      <Section label="Thread list" note="Threads that need you and pinned threads stay on top. Applies on the glasses and here.">
        <ToggleRow label="Show T3 groups" hint="Threads you grouped in T3 share one row on the glasses. Tap it to open the group." checked={s.threadGroups} onChange={threadGroups => void fleet.updateSettings({ threadGroups })} />
        <ToggleRow label="Group by project" hint="A heading for each project." checked={s.groupByProject} onChange={groupByProject => void fleet.updateSettings({ groupByProject })} />
      </Section>
      <Section label="Usage page" note="Limits for a single model, such as “Weekly · Fable”. Off also leaves them out of the dashboard and warnings.">
        <ToggleRow label="Show per-model limits" checked={s.perModelLimits} onChange={perModelLimits => void fleet.updateSettings({ perModelLimits })} />
      </Section>
      <Section label="Beside each thread in the list" note="Shown after the title, in this order, when there is room.">
        {LIST_FIELDS.map(f => (
          <ToggleRow key={f.value} label={f.label} hint={f.hint} checked={s.listFields.includes(f.value)} onChange={on => void fleet.updateSettings({ listFields: toggleField(s.listFields, f.value, on) })} />
        ))}
      </Section>
      {/* Only builds made with a bridge address contain the widget. */}
      {import.meta.env.VITE_WIDGET_ENDPOINT && <WidgetKey fleet={fleet} />}
    </>
  )
}
