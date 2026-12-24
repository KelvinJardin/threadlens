import { uuid } from '../uuid'
import type { Net } from '../net'
import { canOperate, ReadOnlyError } from './launch'
import { rpc } from './rpc'
import type { Session } from './session'

/** 08:00 local time on the next calendar day: what Snooze on the list does. */
export function snoozeUntilTomorrow(now: Date): string {
  const until = new Date(now)
  until.setDate(until.getDate() + 1)
  until.setHours(8, 0, 0, 0)
  return until.toISOString()
}

/**
 * Files a thread away. `expectedLatestRunId` makes the server reject the command if a newer run
 * appeared since the client looked; the glasses' thread data carries no run id, so it is usually omitted.
 */
export function settleCommand(threadId: string, expectedLatestRunId?: string | null) {
  return {
    type: 'thread.settle' as const,
    commandId: uuid(),
    threadId,
    ...(expectedLatestRunId ? { expectedLatestRunId } : {}),
  }
}

export function unsettleCommand(threadId: string) {
  return { type: 'thread.unsettle' as const, commandId: uuid(), threadId, reason: 'user' as const }
}

export function snoozeCommand(threadId: string, snoozedUntil: string) {
  return { type: 'thread.snooze' as const, commandId: uuid(), threadId, snoozedUntil }
}

export function unsnoozeCommand(threadId: string) {
  return { type: 'thread.unsnooze' as const, commandId: uuid(), threadId, reason: 'user' as const }
}

export function stopCommand(threadId: string) {
  return { type: 'thread.stop' as const, commandId: uuid(), threadId }
}

/** Marks a thread read up to `visitedAt`, for every device. `opened`: you opened it, rather than it changing in view. */
export function visitCommand(threadId: string, visitedAt: string, opened: boolean) {
  return { type: 'thread.visit' as const, commandId: uuid(), threadId, visitedAt, ...(opened ? { opened } : {}) }
}

function dispatch(net: Net, session: Session, command: object) {
  if (!canOperate(session)) throw new ReadOnlyError()
  return rpc(net, session, 'orchestration.dispatchCommand', command)
}

export function settleThread(net: Net, session: Session, threadId: string, expectedLatestRunId?: string | null) {
  return dispatch(net, session, settleCommand(threadId, expectedLatestRunId))
}

export function unsettleThread(net: Net, session: Session, threadId: string) {
  return dispatch(net, session, unsettleCommand(threadId))
}

export function snoozeThread(net: Net, session: Session, threadId: string, snoozedUntil: string) {
  return dispatch(net, session, snoozeCommand(threadId, snoozedUntil))
}

export function unsnoozeThread(net: Net, session: Session, threadId: string) {
  return dispatch(net, session, unsnoozeCommand(threadId))
}

export function visitThread(net: Net, session: Session, threadId: string, visitedAt: string, opened: boolean) {
  return dispatch(net, session, visitCommand(threadId, visitedAt, opened))
}

export function stopThread(net: Net, session: Session, threadId: string) {
  return dispatch(net, session, stopCommand(threadId))
}
