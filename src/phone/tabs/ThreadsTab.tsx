import { useState } from 'react'
import { ListItem } from 'even-toolkit/web/list-item'
import type { Fleet, FleetState } from '../../fleet'
import { byGroup, byProject, coordinatorOf, isAsking, NO_PROJECT } from '../../t3/pinned'
import type { PinnedThread } from '../../t3/types'
import { Section, ThreadRow, useTick, type Toast } from '../ui'

/** Each list shows this many threads until you ask for the rest. */
const LIMIT = 5

function ThreadList({ title, note, empty, threads, multi, pinned, onOpen, pin }: { title: string; note?: string; empty: string; threads: PinnedThread[]; multi: boolean; pinned: boolean; onOpen: (t: PinnedThread) => void; pin: (t: PinnedThread) => (() => Promise<void>) | undefined }) {
  const [all, setAll] = useState(false)
  return (
    <Section label={title} note={note}>
      {threads.length
        ? (
          <>
            {(all ? threads : threads.slice(0, LIMIT)).map(t => <ThreadRow key={`${t.machineId}:${t.id}`} thread={t} multi={multi} pinned={pinned} onOpen={() => onOpen(t)} onPin={pin(t)} />)}
            {threads.length > LIMIT && <ListItem title={all ? 'Show fewer' : `Show ${threads.length - LIMIT} more`} onPress={() => setAll(v => !v)} />}
          </>
        )
        : <div className="bg-surface px-4 py-4 text-[15px] text-text-dim">{empty}</div>}
    </Section>
  )
}

/** Your threads. Tap one to open it on the glasses. */
export function ThreadsTab({ fleet, state, onToast }: { fleet: Fleet; state: FleetState; onToast: (t: Toast) => void }) {
  useTick(state.threads.some(t => t.runStartedAt))
  const multi = state.machines.length > 1
  const open = async (thread: PinnedThread) => {
    const result = await fleet.openOnGlasses(thread.machineId, thread.id)
    onToast(result === 'ok'
      ? { text: `Opened “${thread.title}” on your glasses`, ok: true }
      : { text: result === 'busy' ? 'Finish what you are doing on the glasses first' : 'Open this app from the glasses to connect them', ok: false })
  }
  /** Nothing for a read-only machine: T3 would refuse. */
  const pin = (thread: PinnedThread, pinned: boolean) => {
    const machine = fleet.machine(thread.machineId)
    if (!machine?.canOperateTasks) return undefined
    return async () => {
      try {
        await machine.setPinned(thread.id, pinned)
        onToast({ text: `${pinned ? 'Pinned' : 'Unpinned'} “${thread.title}”`, ok: true })
      } catch (error) {
        onToast({ text: error instanceof Error ? error.message : String(error), ok: false })
      }
    }
  }
  const { groups, rest } = state.settings.threadGroups ? byGroup(state.others) : { groups: [], rest: state.others }
  const grouped = [...groups.filter(g => g.threads.some(isAsking)), ...groups.filter(g => !g.threads.some(isAsking))]
    .map(g => {
      const lead = coordinatorOf(g.threads, [...state.threads, ...state.others])
      const team = g.threads.filter(t => t !== lead)
      return { title: g.name, threads: [...(lead ? [lead] : []), ...team.filter(isAsking), ...team.filter(t => !isAsking(t))] }
    })
  const needYou = rest.filter(isAsking)
  const others = state.settings.groupByProject && state.others.length
    ? [
        ...(needYou.length ? [{ title: 'Needs you', threads: needYou }] : []),
        ...grouped,
        ...byProject(rest.filter(t => !isAsking(t))).map(g => ({ title: g.project || NO_PROJECT, threads: g.threads })),
      ]
    : [...grouped, ...(rest.length || !grouped.length ? [{ title: 'Other threads', threads: rest }] : [])]
  return (
    <>
      <ThreadList title="Pinned" note="Tap a thread to open it on your glasses." empty="Pin a thread below, or in T3, to keep it at the top here and on your glasses." threads={state.threads} multi={multi} pinned onOpen={open} pin={t => pin(t, false)} />
      {others.map((g, i) => <ThreadList key={`${i}:${g.title}`} title={g.title} empty="No other open threads." threads={g.threads} multi={multi} pinned={false} onOpen={open} pin={t => pin(t, true)} />)}
    </>
  )
}
