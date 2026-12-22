import { isBusy } from './pinned'
import type { ThreadShell } from './types'

/** T3's guess at your next message, and the run it follows. T3 sends null when it has none. */
export interface Suggestion { runId: string; text: string }

/**
 * The suggestion to offer, on one line, or null. As in T3's own composer, it only holds while the run
 * it follows is the thread's latest and finished well.
 */
export function offered(suggestion: Suggestion | null, thread: ThreadShell | undefined): string | null {
  if (!suggestion || !thread || thread.latestRunId !== suggestion.runId) return null
  if (thread.status !== 'completed' || isBusy(thread.activityRunStatus ?? '') || thread.pendingRuntimeRequest !== null) return null
  return suggestion.text.replace(/\s+/g, ' ').trim() || null
}
