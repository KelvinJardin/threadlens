import { describe, expect, it } from 'vitest'
import type { Net } from '../net'
import { ReadOnlyError } from './launch'
import type { Session } from './session'
import {
  settleCommand, settleThread, snoozeCommand, snoozeThread, snoozeUntilTomorrow, stopCommand, stopThread,
  unsettleCommand, unsettleThread, unsnoozeCommand, unsnoozeThread,
} from './threadActions'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/

const session = (scope: string): Session => ({ origin: 'https://mac.example', accessToken: 't', expiresAt: 0, scope })

describe('thread action commands', () => {
  it('settle carries the thread id and a fresh command id', () => {
    const command = settleCommand('th-1')
    expect(command).toMatchObject({ type: 'thread.settle', threadId: 'th-1' })
    expect(command.commandId).toMatch(UUID)
    expect('expectedLatestRunId' in command).toBe(false)
  })

  it('settle sends expectedLatestRunId only when there is one', () => {
    expect(settleCommand('th-1', 'run-9').expectedLatestRunId).toBe('run-9')
    expect('expectedLatestRunId' in settleCommand('th-1', null)).toBe(false)
  })

  it('unsettle and unsnooze ask for the user’s own undo', () => {
    expect(unsettleCommand('th-1')).toMatchObject({ type: 'thread.unsettle', threadId: 'th-1', reason: 'user' })
    expect(unsnoozeCommand('th-1')).toMatchObject({ type: 'thread.unsnooze', threadId: 'th-1', reason: 'user' })
  })

  it('snooze passes the time straight through', () => {
    expect(snoozeCommand('th-1', '2026-12-04T08:00:00.000Z')).toMatchObject({
      type: 'thread.snooze', threadId: 'th-1', snoozedUntil: '2026-12-04T08:00:00.000Z',
    })
  })

  it('stop names the thread and nothing else', () => {
    expect(stopCommand('th-1')).toMatchObject({ type: 'thread.stop', threadId: 'th-1' })
    expect(stopCommand('th-1')).not.toHaveProperty('reason')
  })

  it('refuses to send without operate access', () => {
    // The senders check the scope before they touch the network, so no socket is needed here.
    const net = {} as Net
    const readOnly = session('orchestration:read')
    expect(() => settleThread(net, readOnly, 'th-1')).toThrow(ReadOnlyError)
    expect(() => unsettleThread(net, readOnly, 'th-1')).toThrow(ReadOnlyError)
    expect(() => snoozeThread(net, readOnly, 'th-1', '2026-12-04T08:00:00.000Z')).toThrow(ReadOnlyError)
    expect(() => unsnoozeThread(net, readOnly, 'th-1')).toThrow(ReadOnlyError)
    expect(() => stopThread(net, readOnly, 'th-1')).toThrow(ReadOnlyError)
  })
})

describe('snoozeUntilTomorrow', () => {
  const local = (y: number, m: number, d: number, h: number, min = 0) => new Date(y, m - 1, d, h, min)

  it('is 08:00 local on the next calendar day', () => {
    const until = new Date(snoozeUntilTomorrow(local(2026, 12, 3, 14, 30)))
    expect(until.getFullYear()).toBe(2026)
    expect(until.getMonth()).toBe(11)
    expect(until.getDate()).toBe(4)
    expect(until.getHours()).toBe(8)
    expect(until.getMinutes()).toBe(0)
  })

  it('rolls over a month and a year', () => {
    const newYear = new Date(snoozeUntilTomorrow(local(2026, 12, 31, 10)))
    expect([newYear.getFullYear(), newYear.getMonth(), newYear.getDate()]).toEqual([2027, 0, 1])
    const february = new Date(snoozeUntilTomorrow(local(2026, 1, 31, 23, 59)))
    expect([february.getMonth(), february.getDate()]).toEqual([1, 1])
  })

  it('is always in the future', () => {
    const now = local(2026, 6, 15, 7, 59)
    expect(Date.parse(snoozeUntilTomorrow(now))).toBeGreaterThan(now.getTime())
  })
})
