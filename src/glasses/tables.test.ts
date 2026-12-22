import { expect, it } from 'vitest'
import { plainText } from './screens'
import { tableRows } from './tables'

it('reads Markdown tables as labelled rows, keeping empty columns aligned', () => {
  expect(plainText('| **Task** | Host | Status |\n|:---|:---:|---:|\n| Tests | Mac | OK |\n| Build | | Queued |')).toBe(
    '• Tests — Host: Mac · Status: OK\n• Build — Status: Queued')
  expect(tableRows('A | B\n--- | ---\nx | y\\|z')).toBe('• x — B: y|z')
})
it('leaves code fences, shell pipelines and unfinished tables intact', () => {
  for (const s of ['~~~\na|b\n---|---\nx|y\n~~~', 'git log | head', 'A|B\n---|---']) expect(tableRows(s)).toBe(s)
})
