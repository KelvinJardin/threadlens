import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { PNG } from 'pngjs'
import { openSimulator } from './simulatorSession.mjs'

const output = 'build/simulator'
await mkdir(output, { recursive: true })
const sim = await openSimulator('pinned')

async function checkScreen(name) {
  const reference = PNG.sync.read(await readFile('assets/screenshots/' + name + '.png'))
  const end = Date.now() + 25000
  let difference
  while (Date.now() < end) {
    await delay(250)
    const frame = await sim.frame()
    if (!frame) continue
    if (frame.width !== reference.width || frame.height !== reference.height) throw new Error('Unexpected glasses resolution')
    let error = 0
    let light = 0
    for (let i = 0; i < frame.data.length; i += 4) {
      // Ignore the list clock and changing activity.
      if (name === 'list' && (i / 4 % frame.width >= 300 || i / 4 >= 108 * frame.width)) continue
      light += reference.data[i + 1]
      error += Math.abs(frame.data[i + 1] - reference.data[i + 1])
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
  await sim.gesture('click')
  await checkScreen('compose')
  await sim.gesture('double_click')
  await checkScreen('list')
  await sim.gesture('down')
  await sim.gesture('down')
  await sim.gesture('click')
  await sim.gesture('click')
  await checkScreen('question')
} finally {
  await sim.close()
}
