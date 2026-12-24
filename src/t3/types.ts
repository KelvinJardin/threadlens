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
  lastVisitedAt?: string | null
  pendingRuntimeRequest: unknown | null
  activityRunStartedAt?: string | null
  /** Status of the run that is live right now. Wins over `status`, which can lag (a steer cancels the old run). */
  activityRunStatus?: string | null
  settledOverride?: 'settled' | 'active' | null
  snoozedUntil?: string | null
  pullRequests?: PullRequestLink[]
  lineage: { relationshipToParent?: string | null }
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
  /** Set while a run is active; drives the live elapsed timer. */
  runStartedAt: string | null
}
