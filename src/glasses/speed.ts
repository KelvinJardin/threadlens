/** How long the glasses take to draw, for the speed check under Help. Nothing leaves the phone. */
export interface SpeedReport {
  /** From the app opening to the first thread on the glasses. */
  firstListMs: number | null
  text: { count: number; total: number; worst: number }
  page: { count: number; total: number; worst: number }
}

const none = () => ({ count: 0, total: 0, worst: 0 })

export class Speed {
  /** Replaced on every change, so React can compare it. */
  report: SpeedReport = { firstListMs: null, text: none(), page: none() }
  private listeners = new Set<() => void>()

  /** Times one call to the glasses. */
  async time<T>(kind: 'text' | 'page', call: () => Promise<T>): Promise<T> {
    const start = performance.now()
    try { return await call() } finally {
      const ms = performance.now() - start
      const { count, total, worst } = this.report[kind]
      this.set({ [kind]: { count: count + 1, total: total + ms, worst: Math.max(worst, ms) } })
    }
  }

  /** The first call counts; the page's own clock starts when the app opens. */
  listShown() { if (this.report.firstListMs === null) this.set({ firstListMs: performance.now() }) }

  private set(change: Partial<SpeedReport>) {
    this.report = { ...this.report, ...change }
    for (const listener of this.listeners) listener()
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
}

/** Shared by the glasses, which fill it, and the phone page, which shows it. */
export const speed = new Speed()
