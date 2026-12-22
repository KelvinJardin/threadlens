import { describe, expect, it } from 'vitest'
import type { Net } from '../net'
import { exchangePairing, sessionIdForRemoval, uploadUrl } from './http'

describe('uploadUrl', () => {
  const origin = 'https://mac.tail.ts.net'

  it('keeps a path on the paired origin', () => {
    expect(uploadUrl(origin, '/api/attachments/voice.wav')).toBe('https://mac.tail.ts.net/api/attachments/voice.wav')
    expect(uploadUrl(origin, '/api/attachments/voice.wav?sig=abc')).toBe('https://mac.tail.ts.net/api/attachments/voice.wav?sig=abc')
  })

  it('rejects anything that would leave the paired origin', () => {
    for (const bad of [
      '@other.ts.net/voice.wav',
      'https://other.ts.net/voice.wav',
      '//other.ts.net/voice.wav',
      '/voice.wav@other.ts.net',
      'voice.wav',
      '',
      '/voice.wav\nHost: other.ts.net',
    ]) {
      expect(() => uploadUrl(origin, bad)).toThrow(/rejected/)
    }
  })
})

describe('pairing permissions', () => {
  const target = { origin: 'https://machine.example.ts.net', credential: 'one-time' }
  it('limits even a broad pairing code to the selected scopes', async () => {
    const scopes: string[] = []
    const net = { fetch: async (_input: string, init: { body: URLSearchParams }) => {
      scopes.push(init.body.get('scope')!)
      return Response.json({ access_token: 'token', expires_in: 3600, scope: 'orchestration:read' })
    } } as unknown as Net
    const session = await exchangePairing(net, target, 'test')
    expect(session.scope).toBe('orchestration:read')
    await exchangePairing(net, target, 'test', { readOnly: true, providers: true })
    await exchangePairing(net, target, 'test', { diagnostics: true, providers: true })
    expect(scopes).toEqual([
      'orchestration:read orchestration:operate',
      'orchestration:read',
      'orchestration:read orchestration:operate diagnostics:read providers:manage',
    ])
  })

  it('never uses a token or arbitrary server text as a command argument', async () => {
    const session = { origin: target.origin, accessToken: 'secret', expiresAt: 9999999999999, scope: 'read' }
    for (const sessionId of ['secret', '-f', 'id with spaces', 'abc; echo example']) {
      const net = { fetch: async () => Response.json({ authenticated: true, sessionId }) } as unknown as Net
      expect(await sessionIdForRemoval(net, session)).toBeUndefined()
    }
  })
})
