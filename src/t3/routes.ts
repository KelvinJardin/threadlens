import type { Net } from '../net'
import { fetchDescriptor } from './http'
import { sessionExpired, type Session } from './session'

// Follow T3's tailnet-before-relay ordering for the two Even Hub HTTPS routes.
// https://github.com/pingdotgg/t3code/blob/main/packages/client-runtime/src/connection/routes.ts
export function routeName(origin: string) {
  const url = new URL(origin)
  if (url.protocol !== 'https:') return undefined
  if (url.hostname.endsWith('.ts.net')) return 'Tailscale'
  if (url.hostname.endsWith('.t3coderelay.com')) return 'T3 Connect'
}

export interface Routes { session: Session; alternate?: Session }

export function pairRoutes(session: Session, previous?: Routes): Routes {
  const kind = routeName(session.origin)
  const alternate = kind && [previous?.session, previous?.alternate].find(s =>
    s && !sessionExpired(s) && routeName(s.origin) && routeName(s.origin) !== kind)
  if (!alternate) return { session }
  return kind === 'Tailscale' ? { session, alternate } : { session: alternate, alternate: session }
}

export async function reachable(net: Net, id: string, session: Session): Promise<boolean> {
  if (sessionExpired(session)) return false
  // Even's native fetch bridge may ignore AbortSignal. Bound the wait independently.
  const controller = new AbortController()
  const signal = controller.signal
  let timer: ReturnType<typeof setTimeout> | undefined
  const check = async () => {
    const descriptor = await fetchDescriptor(net, session.origin, 4000)
    if (signal.aborted || descriptor.environmentId !== id) return false
    const response = await net.fetch(session.origin + '/api/auth/session', {
      headers: { authorization: 'Bearer ' + session.accessToken, 'x-t3-orchestration-protocol': '2' },
      signal, redirect: 'error',
    })
    return response.ok && (await response.json()).authenticated === true
  }
  try {
    return await Promise.race([check(), new Promise<boolean>(resolve => {
      timer = setTimeout(() => { controller.abort(); resolve(false) }, 5000)
    })])
  } catch { return false }
  finally { clearTimeout(timer) }
}
