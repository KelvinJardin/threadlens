import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { NOW, shellThread, t3Server } from '../../test/t3Server'
import { Fleet } from '../fleet'
import { packShell, shellCacheKey, unpackShell } from './shellCache'
import { fromSnapshot } from './shellStore'

beforeEach(() => { vi.useFakeTimers({ now: new Date(NOW) }) })
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers() })

describe('the remembered list', () => {
  it('keeps open threads and that one waits on you, but not what it asks', () => {
    const raw = packShell(fromSnapshot({
      threads: [
        shellThread('a', { pendingRuntimeRequest: { command: 'rm secret-file' }, group: { id: 'g', name: 'Team' } }),
        shellThread('b', { settledOverride: 'settled' }),
      ],
      projects: [{ id: 'web', title: 'Storefront' }, { id: 'unused', title: 'Unused' }],
    }))
    expect(raw).not.toContain('secret-file')
    const shell = unpackShell(raw)!
    expect([...shell.threads.keys()]).toEqual(['a'])
    expect(shell.threads.get('a')).toMatchObject({ pendingRuntimeRequest: {}, group: { name: 'Team' } })
    expect([...shell.projects.keys()]).toEqual(['web'])
  })

  it('keeps pinned threads first when there are too many', () => {
    const threads = Array.from({ length: 80 }, (_, i) => shellThread(`t${i}`, { pinnedAt: i === 79 ? NOW : null, updatedAt: new Date(Date.parse(NOW) - i * 1000).toISOString() }))
    const kept = [...unpackShell(packShell(fromSnapshot({ threads, projects: [] })))!.threads.keys()]
    expect(kept).toHaveLength(60)
    expect(kept.slice(0, 2)).toEqual(['t79', 't0'])
  })

  it('is nothing when there is none, or it cannot be read', () => {
    expect(unpackShell(null)).toBeNull()
    expect(unpackShell('{')).toBeNull()
    expect(unpackShell('{}')).toBeNull()
  })

  it('is written after the server answers, only when it changed, and goes when the machine is removed', async () => {
    const server = t3Server()
    const data = new Map([['t3g2.machines', JSON.stringify([{ id: 'box', label: 'Box', session: server.session }])]])
    const set = vi.fn(async (k: string, v: string) => void data.set(k, v))
    const fleet = new Fleet(server.net, { get: async k => data.get(k) ?? null, set, remove: async k => void data.delete(k) }, 'test')
    await fleet.init()
    await vi.advanceTimersByTimeAsync(4000)
    expect([...unpackShell(data.get(shellCacheKey('box'))!)!.threads.keys()]).toEqual(['a', 'b'])
    const writes = () => set.mock.calls.filter(([k]) => k === shellCacheKey('box')).length
    await vi.advanceTimersByTimeAsync(120_000)
    expect(writes()).toBe(1)
    await fleet.remove('box')
    await vi.advanceTimersByTimeAsync(60_000)
    expect(data.has(shellCacheKey('box'))).toBe(false)
  })
})
