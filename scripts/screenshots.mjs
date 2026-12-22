// Retakes every glasses screenshot in the README and the store listing from sample threads.
// Look at the results before committing them: `npm run test:simulator` compares against some of these.
import { readFile, writeFile } from 'node:fs/promises'
import { setTimeout as delay } from 'node:timers/promises'
import { PNG } from 'pngjs'
import { openSimulator } from './simulatorSession.mjs'

const down = n => Array(n).fill('down')
/** Per page: gestures, then the file to save. The names in `store` are the listing's order. */
const TOURS = {
  pinned: [
    ['list'], [...down(4), 'context_menu', 'menu'],
  ],
  // Each tour starts afresh, so one screen's changes never show in another's.
  'pinned#compose': [['click', 'compose']],
  'pinned#thread': [[...down(3), 'click', 'thread']],
  'pinned#table': [[...down(5), 'click', 'table']],
  'pinned#suggestion': [[...down(4), 'click', 'suggestion']],
  'pinned#question': [[...down(2), 'click', 'click', 'question'], ['click', 'down', 'click', 'down', 'click', 'multi-select'], [...down(2), 'click', 'answered']],
  dashboard: [['dashboard']],
  usage: [['usage'], ['click', 'usage-accounts']],
  tasks: [['tasks']],
  'thread:demo:p1': [['page']],
}
const STORE = {
  '1-list': 'list', '2-live-thread': 'thread', '3-question': 'question', '4-multi-select': 'multi-select', '5-answered': 'answered',
  '6-dashboard': 'dashboard', '7-usage': 'usage', '8-thread-page': 'page', '9-usage-accounts': 'usage-accounts', '10-tasks': 'tasks',
  '11-thread-actions': 'menu', '12-table': 'table', '13-new-thread': 'compose', '14-suggested-reply': 'suggestion',
}

for (const [tour, stops] of Object.entries(TOURS)) {
  const sim = await openSimulator(tour.split('#')[0])
  try {
    for (let i = 0; i < 100 && !(await sim.frame()); i++) await delay(250)
    await delay(6000)
    for (const stop of stops) {
      for (const action of stop.slice(0, -1)) await sim.gesture(action)
      await delay(1200)
      await writeFile(`assets/screenshots/${stop.at(-1)}.png`, PNG.sync.write(await sim.frame()))
      console.log('took', stop.at(-1))
    }
  } finally {
    await sim.close()
  }
}
/** As the simulator exports it: every lit pixel pure green, its brightness in the alpha channel. */
function transparent(png) {
  for (let i = 0; i < png.data.length; i += 4) {
    png.data[i + 3] = png.data[i + 1]
    png.data[i + 1] = 255
  }
  return png
}
// The README keeps the black background, which reads on any page. The store gets transparent ones.
for (const [store, name] of Object.entries(STORE)) {
  const png = PNG.sync.read(await readFile(`assets/screenshots/${name}.png`))
  await writeFile(`store/screenshots/${store}.png`, PNG.sync.write(transparent(png)))
}
