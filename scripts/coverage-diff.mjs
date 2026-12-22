import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export function changedCoverage(report, files, diff) {
  const records = new Map()
  let lines
  for (const row of report.split(/\r?\n/)) {
    if (row.startsWith('SF:')) {
      lines = new Map()
      records.set(resolve(row.slice(3)), lines)
    }
    if (row.startsWith('DA:')) {
      const [line, hits] = row.slice(3).split(',').map(Number)
      lines.set(line, hits > 0)
    }
  }
  if (!records.size) throw new Error('Missing LCOV data')
  let total = 0
  const missed = []
  for (const file of files) {
    if (!/\.tsx?$/.test(file) || /\.(test|d)\.tsx?$/.test(file)) continue
    const counts = records.get(resolve(file))
    if (!counts) throw new Error('Missing coverage for ' + file)
    for (const match of diff(file).matchAll(/^@@ -[\d,]+ \+(\d+)(?:,(\d+))? @@/gm)) {
      const start = Number(match[1])
      const end = start + Number(match[2] ?? 1)
      for (let line = start; line < end; line++) {
        if (!counts.has(line)) continue
        total++
        if (!counts.get(line)) missed.push(file + ':' + line)
      }
    }
  }
  const covered = total - missed.length
  return { total, covered, missed, pass: covered * 100 >= total * 80 }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const base = process.argv[2] || 'origin/main'
  const diff = (path, ...args) => execFileSync('git', ['--literal-pathspecs', 'diff', '--no-ext-diff', '--no-color', '--no-renames',
    '--merge-base', ...args, '--end-of-options', base, '--', path], { encoding: 'utf8' })
  const files = diff('src', '--name-only', '-z', '--diff-filter=AMT').split('\0')
  const result = changedCoverage(readFileSync('coverage/lcov.info', 'utf8'), files, file => diff(file, '-U0'))
  console.log(`Changed executable lines covered: ${result.covered}/${result.total} (minimum 80%)`)
  for (const line of result.missed) console.log('Uncovered', line)
  if (!result.pass) process.exitCode = 1
}
