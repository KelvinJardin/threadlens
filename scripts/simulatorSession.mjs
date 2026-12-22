import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { PNG } from 'pngjs'
import { createServer } from 'vite'

const api = 'http://127.0.0.1:19421/api/'

/** The app with sample threads in the Even Hub simulator, opened on `page`. Needs x64 Linux and a display. */
export async function openSimulator(page) {
  const binary = createRequire(import.meta.url).resolve('@evenrealities/sim-linux-x64/bin/evenhub-simulator')
  const server = await createServer({ server: { watch: null, host: '127.0.0.1', port: 5197, strictPort: true } })
  await server.listen()
  const home = await mkdtemp(join(tmpdir(), 'thread-lens-'))
  const sim = spawn(binary, ['http://127.0.0.1:5197/#showcase&page=' + encodeURIComponent(page), '--automation-port', '19421', '--no-glow', '--no-aid'], {
    stdio: 'inherit',
    env: { ...process.env, GDK_BACKEND: 'x11', LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_DMABUF_RENDERER: '1',
      XDG_CONFIG_HOME: home, XDG_DATA_HOME: home, XDG_CACHE_HOME: home },
  })

  return {
    async gesture(action) {
      const res = await fetch(api + 'input', { method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }), signal: AbortSignal.timeout(3000) })
      if (!res.ok) throw new Error(action + ' failed: ' + res.status)
      await delay(500)
    },

    /** What the glasses show, the green display composited onto black, or null while there is nothing yet. */
    async frame() {
      if (sim.exitCode !== null || sim.signalCode) throw new Error('Simulator exited')
      const res = await fetch(api + 'screenshot/glasses', { signal: AbortSignal.timeout(3000) }).catch(() => null)
      if (!res?.ok) return null
      const frame = PNG.sync.read(Buffer.from(await res.arrayBuffer()))
      for (let i = 0; i < frame.data.length; i += 4) {
        frame.data[i + 1] = Math.round(frame.data[i + 1] * frame.data[i + 3] / 255)
        frame.data[i + 3] = 255
      }
      return frame
    },

    async close() {
      if (sim.exitCode === null && sim.signalCode === null) {
        const exited = once(sim, 'exit')
        sim.kill()
        await exited
      }
      await server.close()
      await rm(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
    },
  }
}
