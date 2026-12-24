import type { PinnedThread, ShellSnapshot, ThreadShell, ThreadStatus } from './types'

const BUSY = new Set(['preparing', 'queued', 'starting', 'running', 'waiting'])

export const isBusy = (status: string) => BUSY.has(status)

/**
 * What the thread is doing now. `status` reflects the latest finished run, so after a steer it reads
 * `cancelled` while the replacement run is going; `activityRunStatus` is the live run when there is one.
 */
export function effectiveStatus(t: Pick<ThreadShell, 'status' | 'activityRunStatus'>): ThreadStatus {
  const live = t.activityRunStatus
  return live && BUSY.has(live) ? (live as ThreadStatus) : t.status
}

export const isSnoozed = (t: Pick<ThreadShell, 'snoozedUntil'>, now = Date.now()) =>
  Boolean(t.snoozedUntil) && Date.parse(t.snoozedUntil!) > now

/** Finished since you last read it on any device: the rule T3's own apps use for a new reply. */
export function isUnread(t: Pick<ThreadShell, 'status' | 'lastVisitedAt' | 'latestRunCompletedAt' | 'latestRunQuiet'>): boolean {
  if (!t.lastVisitedAt || !t.latestRunCompletedAt || t.latestRunQuiet) return false
  if (t.status === 'interrupted' || t.status === 'cancelled') return false
  return Date.parse(t.latestRunCompletedAt) > Date.parse(t.lastVisitedAt)
}

/**
 * Shown on the glasses: pinned and not settled, snoozed, archived or deleted (T3's rules: settled is
 * `settledOverride === 'settled'`, snoozed is `snoozedUntil` in the future). Subagent children never show.
 */
export const isGlassesThread = (t: ThreadShell, now = Date.now()) => Boolean(t.pinnedAt) && isOpenThread(t, now)

/** Not settled, snoozed, archived or deleted, and not a subagent's: a thread you would actually pick up. */
export const isOpenThread = (t: ThreadShell, now = Date.now()) =>
  t.settledOverride !== 'settled' && !isSnoozed(t, now) &&
  !t.archivedAt && !t.deletedAt && t.lineage.relationshipToParent !== 'subagent'

/** The rest of your chats: open threads that are not pinned. */
export const isOtherThread = (t: ThreadShell, now = Date.now()) => !t.pinnedAt && isOpenThread(t, now)

/** Same ordering as the T3 sidebar's pinned block: keyed threads first, then newest-created. */
function byPinOrder(a: ThreadShell, b: ThreadShell): number {
  const ka = a.pinOrderKey ?? null
  const kb = b.pinOrderKey ?? null
  if (ka !== null && kb !== null) return ka < kb ? -1 : ka > kb ? 1 : a.id.localeCompare(b.id)
  if (ka !== null) return -1
  if (kb !== null) return 1
  return Date.parse(b.createdAt) - Date.parse(a.createdAt) || a.id.localeCompare(b.id)
}

export function pinnedThreads(snapshot: ShellSnapshot, machine = { id: '', label: '' }): PinnedThread[] {
  const projects = new Map(snapshot.projects.map(p => [p.id, p.title]))
  return snapshot.threads
    .filter(t => isGlassesThread(t))
    .sort(byPinOrder)
    .map(t => toPinned(t, projects, machine))
}

export function toPinned(t: ThreadShell, projects: Map<string, string>, machine: { id: string; label: string }): PinnedThread {
  return {
      machineId: machine.id,
      machineLabel: machine.label,
      id: t.id,
      title: t.title,
      project: projects.get(t.projectId) ?? '',
      status: effectiveStatus(t),
      needsInput: t.pendingRuntimeRequest !== null,
      updatedAt: t.updatedAt,
      ...(t.lastVisitedAt === undefined ? {} : { unread: isUnread(t) }),
      runStartedAt: isBusy(effectiveStatus(t)) ? t.activityRunStartedAt ?? null : null,
      ...(t.createdBy ? { createdBy: t.createdBy } : {}),
      ...(typeof t.group?.id === 'string' && typeof t.group.name === 'string' ? { group: { id: t.group.id, name: t.group.name }, createdAt: t.createdAt } : {}),
  }
}

/** True when the thread is waiting on you: a question, an approval, or a status of `waiting`. */
export const isAsking = (t: Pick<PinnedThread, 'needsInput' | 'status'>) => t.needsInput || t.status === 'waiting'

/** Threads that are waiting on you first, then the rest. Both groups keep their pin order. */
export function askingFirst<T extends Pick<PinnedThread, 'needsInput' | 'status'>>(threads: T[]): T[] {
  return [...threads.filter(isAsking), ...threads.filter(t => !isAsking(t))]
}

/** Threads by project name, projects in the order their first thread comes. Threads with no project go last. */
export function byProject(threads: PinnedThread[]): Array<{ project: string; threads: PinnedThread[] }> {
  const groups = new Map<string, PinnedThread[]>()
  for (const t of threads) groups.set(t.project, [...(groups.get(t.project) ?? []), t])
  return [...groups].map(([project, list]) => ({ project, threads: list })).sort((a, b) => Number(!a.project) - Number(!b.project))
}
export const NO_PROJECT = 'No project'

export interface GroupOfThreads { id: string; name: string; threads: PinnedThread[] }

/**
 * The thread that runs a group: the first one you started yourself, when agents started others in it. T3
 * does not mark it, so a group with only your own threads, or only agents' threads, has none.
 */
export function coordinatorOf(threads: PinnedThread[], all: PinnedThread[] = threads): PinnedThread | undefined {
  const id = threads[0]?.group?.id
  const scope = id ? all.filter(t => t.group?.id === id) : all
  if (!scope.some(t => t.createdBy === 'agent')) return undefined
  const lead = scope.filter(t => t.createdBy === 'user').sort((a, b) => Date.parse(a.createdAt ?? '') - Date.parse(b.createdAt ?? ''))[0]
  return lead && threads.includes(lead) ? lead : undefined
}

/**
 * Threads by their T3 group, groups in the order their first thread comes, and the threads left over. A
 * group with one thread to show is not worth a row of its own, so that thread is left over too.
 */
export function byGroup(threads: PinnedThread[]): { groups: GroupOfThreads[]; rest: PinnedThread[] } {
  const all = new Map<string, GroupOfThreads>()
  for (const t of threads) {
    if (!t.group) continue
    const group = all.get(t.group.id)
    if (group) group.threads.push(t)
    else all.set(t.group.id, { ...t.group, threads: [t] })
  }
  const groups = [...all.values()].filter(g => g.threads.length > 1)
  const grouped = new Set(groups.flatMap(g => g.threads))
  return { groups, rest: threads.filter(t => !grouped.has(t)) }
}
