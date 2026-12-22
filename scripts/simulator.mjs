import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { PNG } from 'pngjs'
import { createServer } from 'vite'

const binary = createRequire(import.meta.url).resolve('@evenrealities/sim-linux-x64/bin/evenhub-simulator')
const api = 'http://127.0.0.1:19421/api/'
const output = 'build/simulator'
await mkdir(output, { recursive: true })
const server = await createServer({ server: { watch: null, host: '127.0.0.1', port: 5197, strictPort: true } })
await server.listen()
const home = await mkdtemp(join(tmpdir(), 'thread-lens-'))
const sim = spawn(binary, ['http://127.0.0.1:5197/#showcase&page=pinned', '--automation-port', '19421', '--no-glow', '--no-aid'], {
  stdio: 'inherit',
  env: { ...process.env, GDK_BACKEND: 'x11', LIBGL_ALWAYS_SOFTWARE: '1', WEBKIT_DISABLE_DMABUF_RENDERER: '1',
    XDG_CONFIG_HOME: home, XDG_DATA_HOME: home, XDG_CACHE_HOME: home },
})

async function gesture(action) {
  const res = await fetch(api + 'input', { method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action }), signal: AbortSignal.timeout(3000) })
  if (!res.ok) throw new Error(action + ' failed: ' + res.status)
  await delay(500)
}

async function checkScreen(name) {
  const reference = PNG.sync.read(await readFile('assets/screenshots/' + name + '.png'))
  const end = Date.now() + 25000
  let difference
  while (Date.now() < end) {
    await delay(250)
    if (sim.exitCode !== null || sim.signalCode) throw new Error('Simulator exited')
    const res = await fetch(api + 'screenshot/glasses', { signal: AbortSignal.timeout(3000) }).catch(() => null)
    if (!res?.ok) continue
    const frame = PNG.sync.read(Buffer.from(await res.arrayBuffer()))
    if (frame.width !== reference.width || frame.height !== reference.height) throw new Error('Unexpected glasses resolution')
    let error = 0
    let light = 0
    for (let i = 0; i < frame.data.length; i += 4) {
      // Composite the green display onto black. Ignore the list clock and changing activity.
      const green = Math.round(frame.data[i + 1] * frame.data[i + 3] / 255)
      frame.data[i + 1] = green
      frame.data[i + 3] = 255
      if (name === 'list' && (i / 4 % frame.width >= 300 || i / 4 >= 108 * frame.width)) continue
      light += reference.data[i + 1]
      error += Math.abs(green - reference.data[i + 1])
    }
    difference = error / light
    await writeFile(output + '/' + name + '.png', PNG.sync.write(frame))
    if (difference <= 0.04) {
      console.log(name, 'passed, relative pixel difference', difference)
      return
    }
  }
  throw new Error(name + ' did not appear, relative pixel difference ' + difference)
}

try {
  await checkScreen('list')
  await gesture('click')
  await checkScreen('compose')
  await gesture('double_click')
  await checkScreen('list')
  await gesture('down')
  await gesture('down')
  await gesture('click')
  await gesture('click')
  await checkScreen('question')
} finally {
  if (sim.exitCode === null && sim.signalCode === null) {
    const exited = once(sim, 'exit')
    sim.kill()
    await exited
  }
  await server.close()
  await rm(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
}
