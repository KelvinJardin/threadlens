/**
 * The glasses can report one swipe more than once. A second report the same way this soon after the first
 * is a repeat, not another swipe. The rule and its timing come from GlanceCode (sousyllc/glancecode,
 * app/src/input.ts, MIT); see docs/notices/glancecode.txt.
 */
export const REPEAT_MS = 220
const KEPT = 8

export type Direction = 'up' | 'down'
/** One report from the glasses, for the swipe check under Help. `gap` is the time since the report before it. */
export interface SwipeReport { id: number; way: Direction; gap: number | null; repeat: boolean }

export class Swipes {
  private counted: Record<Direction, number> = { up: -Infinity, down: -Infinity }
  private last: number | null = null
  private nextId = 0
  private listeners = new Set<() => void>()
  /** The latest reports, newest first. Replaced on every change, so React can compare it. */
  reports: readonly SwipeReport[] = []

  /** Notes a report and says whether it repeats a swipe already counted. */
  repeat(way: Direction, now: number): boolean {
    const since = now - this.counted[way]
    const repeat = since >= 0 && since < REPEAT_MS // below zero, the phone's clock was set back
    if (!repeat) this.counted[way] = now
    this.reports = [{ id: this.nextId++, way, gap: this.last === null ? null : Math.max(0, now - this.last), repeat }, ...this.reports].slice(0, KEPT)
    this.last = now
    for (const listener of this.listeners) listener()
    return repeat
  }

  reset() {
    this.counted = { up: -Infinity, down: -Infinity }
    this.last = null
    this.reports = []
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
}

/** Shared by the glasses, which fill it, and the phone page, which shows it. */
export const swipes = new Swipes()
