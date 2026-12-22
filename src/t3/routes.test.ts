import { afterEach, describe, expect, it, vi } from 'vitest'
import type { Net } from '../net'
import { Fleet } from '../fleet'
import { pairRoutes, reachable } from './routes'

const tail = { origin: 'https://desktop.example.ts.net', accessToken: 'tail', scope: 'read', expiresAt: Date.now() + 3600000 }
const relay = { ...tail, origin: 'https://prod-example.t3coderelay.com', accessToken: 'relay' }
afterEach(() => { vi.clearAllTimers(); vi.useRealTimers() })

describe('paired routes', () => {
  it('prefers Tailscale in either order and replaces only the renewed route', () => {
    const both = { session: tail, alternate: relay }
    expect(pairRoutes(tail, { session: relay })).toEqual(both)
    expect(pairRoutes(relay, { session: tail })).toEqual(both)
    const fresh = { ...relay, accessToken: 'new' }
    expect(pairRoutes(fresh, both)).toEqual({ session: tail, alternate: fresh })
    expect(pairRoutes(tail, { session: { ...relay, expiresAt: 0 } })).toEqual({ session: tail })
  })

  it('checks identity before sending credentials and rejects anonymous sessions', async () => {
    const fetch = vi.fn().mockResolvedValueOnce(Response.json({ environmentId: 'other' }))
      .mockResolvedValueOnce(Response.json({ environmentId: 'home' }))
      .mockResolvedValueOnce(Response.json({ authenticated: false }))
    const net = { fetch } as unknown as Net
    expect(await reachable(net, 'home', relay)).toBe(false)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(await reachable(net, 'home', relay)).toBe(false)
  })

  it('bounds probes when the bridge ignores abort', async () => {
    vi.useFakeTimers()
    const result = reachable({ fetch: () => new Promise(() => {}) } as unknown as Net, 'home', tail)
    await vi.advanceTimersByTimeAsync(5000)
    expect(await result).toBe(false)
  })

  it('groups addresses by environment, fails over and recovers without moving tokens', async () => {
    vi.useFakeTimers()
    let online = true
    const wrong: string[] = []
    const net = { fetch: async (input: string, init?: RequestInit) => {
      const url = new URL(input)
      const route = url.origin === tail.origin ? tail : relay
      const auth = new Headers(init?.headers).get('authorization')
      if (auth && auth !== 'Bearer ' + route.accessToken) wrong.push(input)
      if (!online && route === tail) throw Error('offline')
      if (url.pathname === '/oauth/token') return Response.json({ access_token: route.accessToken, expires_in: 3600, scope: 'read' })
      if (url.pathname === '/.well-known/t3/environment') return Response.json({ environmentId: 'home', label: 'Home' })
      if (url.pathname === '/api/auth/session') return Response.json({ authenticated: true, sessionId: route === tail ? 'id-1' : 'id-2' })
      if (url.pathname === '/api/auth/websocket-ticket') throw Error('HTTP only')
      return Response.json({ threads: [], projects: [] })
    } } as unknown as Net
    const data = new Map<string, string>()
    const fleet = new Fleet(net, { get: async k => data.get(k) ?? null, set: async (k,v) => void data.set(k,v), remove: async k => void data.delete(k) }, 'test')
    await fleet.pair(tail.origin, 'a')
    await fleet.pair(relay.origin, 'b')
    await vi.advanceTimersByTimeAsync(1)
    expect(fleet.state.machines).toHaveLength(1)
    const machine = fleet.machine('home')!
    expect(machine.session.origin).toBe(tail.origin)
    online = false
    await vi.advanceTimersByTimeAsync(11000)
    expect(machine.session.origin).toBe(relay.origin)
    expect(JSON.parse(data.get('t3g2.machines')!)[0].session.origin).toBe(relay.origin)
    online = true
    await vi.advanceTimersByTimeAsync(61000)
    expect(machine.session.origin).toBe(tail.origin)
    expect(wrong).toEqual([])
    await fleet.setMachineOn('home', false)
    await fleet.remove('home')
    expect(fleet.state.notice).toContain('t3 auth session revoke id-1')
    expect(fleet.state.notice).toContain('t3 auth session revoke id-2')
    expect(fleet.state.notice).not.toContain(tail.accessToken)
    expect(data.get('t3g2.machines')).toBe('[]')
  })
})
