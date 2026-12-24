import { isOpenThread } from './pinned'
import type { ShellState } from './shellStore'
import type { ProjectShell, ThreadShell } from './types'

/**
 * The thread list as it last was, kept on the phone so the glasses can show it at once when the app opens,
 * before the server has answered. Only what the list needs, and only the threads near its top.
 */
const MAX_THREADS = 60

export const shellCacheKey = (machineId: string) => `t3g2.lastList.${machineId}`

export function packShell(shell: ShellState): string {
  const open = [...shell.threads.values()].filter(t => isOpenThread(t))
  const threads = open
    .map(t => ({ t, pinned: Boolean(t.pinnedAt), at: Date.parse(t.updatedAt) }))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.at - a.at)
    .slice(0, MAX_THREADS)
    .map(({ t }): ThreadShell => ({
      id: t.id, projectId: t.projectId, title: t.title, status: t.status, pinnedAt: t.pinnedAt, pinOrderKey: t.pinOrderKey,
      createdAt: t.createdAt, updatedAt: t.updatedAt, archivedAt: null, deletedAt: null,
      lastVisitedAt: t.lastVisitedAt, latestRunCompletedAt: t.latestRunCompletedAt, latestRunQuiet: t.latestRunQuiet,
      // Whether it waits on you, not what it asks: that can hold a command or a path.
      pendingRuntimeRequest: t.pendingRuntimeRequest === null ? null : {},
      activityRunStartedAt: t.activityRunStartedAt, activityRunStatus: t.activityRunStatus,
      lineage: { relationshipToParent: t.lineage.relationshipToParent },
      group: t.group && { id: t.group.id, name: t.group.name }, createdBy: t.createdBy,
    }))
  const used = new Set(threads.map(t => t.projectId))
  const projects = [...shell.projects.values()].filter(p => used.has(p.id)).map((p): ProjectShell => ({ id: p.id, title: p.title }))
  return JSON.stringify({ threads, projects })
}

export function unpackShell(raw: string | null): ShellState | null {
  try {
    const { threads, projects } = JSON.parse(raw ?? '') as { threads: ThreadShell[]; projects: ProjectShell[] }
    return { threads: new Map(threads.map(t => [t.id, t])), projects: new Map(projects.map(p => [p.id, p])), sequence: 0 }
  } catch { return null }
}
