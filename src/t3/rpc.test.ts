import { expect, it, vi } from 'vitest'
import type { Net } from '../net'
import { closeRpc, rpc, warmRpc } from './rpc'

it('closes the request socket on disconnect and drops the cached connection', async () => {
  const session = { origin: 'https://home.example.ts.net', accessToken: 'test', expiresAt: 0, scope: 'read' }
  const close = vi.fn()
  const send = vi.fn()
  class Socket {
    static OPEN = 1
    readyState = 1
    onopen?: () => void
    constructor() { queueMicrotask(() => this.onopen?.()) }
    close = close
    send = send
  }
  const fetch = vi.fn(async () => Response.json({ ticket: 'ticket' }))
  const net = { fetch, WebSocket: Socket } as unknown as Net
  const pending = rpc(net, session, 'server.getConfig', {})
  await vi.waitFor(() => expect(send).toHaveBeenCalledOnce())
  closeRpc(session)
  await expect(pending).rejects.toThrow('dropped')
  expect(close).toHaveBeenCalledOnce()
  warmRpc(net, session)
  closeRpc(session)
  expect(fetch).toHaveBeenCalledTimes(2)
})
