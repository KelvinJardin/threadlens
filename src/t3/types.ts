export type ThreadStatus =
  | 'idle' | 'preparing' | 'queued' | 'starting' | 'running' | 'waiting'
  | 'completed' | 'interrupted' | 'failed' | 'cancelled' | 'rolled_back'

/** A pull request T3 links to a thread. `snapshot` is null until T3 has asked the host about it. */
export interface PullRequestLink {
  number: number
  /** `stack-dismissed` marks one the user removed from the thread. */
  source?: string
  snapshot?: {
    state: string
    isDraft?: boolean | null
    checksState?: string | null
    reviewDecision?: string | null
    mergeability?: string | null
  } | null
}

export interface ThreadShell {
  id: string
  projectId: string
  title: string
  status: ThreadStatus
  latestRunId?: string | null
  pinnedAt?: string | null
  pinOrderKey?: string | null
  createdAt: string
  updatedAt: string
  archivedAt: string | null
  deletedAt: string | null
  /** When you last read it, on any device. Missing from servers that do not keep it; null when never. */
  lastVisitedAt?: string | null
  latestRunCompletedAt?: string | null
  /** A scheduled run that finished with nothing to say. */
  latestRunQuiet?: boolean
  pendingRuntimeRequest: unknown | null
  activityRunStartedAt?: string | null
  /** Status of the run that is live right now. Wins over `status`, which can lag (a steer cancels the old run). */
  activityRunStatus?: string | null
  settledOverride?: 'settled' | 'active' | null
  snoozedUntil?: string | null
  pullRequests?: PullRequestLink[]
  lineage: { relationshipToParent?: string | null }
  /** The T3 group the thread is in. The same id is the same group in every project and on every machine. */
  group?: ThreadGroup | null
  /** Who started it: you, or an agent in another thread. */
  createdBy?: 'user' | 'agent' | 'system' | string
}

export interface ThreadGroup {
  id: string
  name: string
}

export interface ProjectShell {
  id: string
  title: string
}

export interface ShellSnapshot {
  threads: ThreadShell[]
  projects: ProjectShell[]
}

export interface ThreadMessage {
  id: number | string
  role: 'user' | 'assistant' | string
  text: string
  streaming: boolean
  createdAt: string
  /** 'agent' when another thread's agent wrote this user-role message. */
  createdBy?: 'user' | 'agent' | 'system' | string
  /** The thread that sent it, for agent-to-agent messages. */
  senderThreadId?: string
}

export interface ThreadBounded {
  projection: { messages: ThreadMessage[] }
}

export interface PinnedThread {
  machineId: string
  machineLabel: string
  id: string
  title: string
  project: string
  status: ThreadStatus
  needsInput: boolean
  updatedAt: string
  /** T3's own word on whether its last reply is unread. Missing when the server does not keep it. */
  unread?: boolean
  /** Set while a run is active; drives the live elapsed timer. */
  runStartedAt: string | null
  /** Its group in T3, if it is in one. */
  group?: ThreadGroup
  /** When it was started, for a thread in a group. */
  createdAt?: string
  /** Who started the thread ('user', 'agent', 'system', ...). */
  createdBy?: ThreadShell['createdBy']
}
