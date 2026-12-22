// Adapted from tootster/t3-g2, src/glasses/g2text.ts (865ad20).
const cells = (row: string) => row.trim().replace(/^\||\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replaceAll('\\|', '|'))

/** Convert wide tables to one labelled bullet per row, then let the usual G2 text wrapper measure it. */
export function tableRows(markdown: string): string {
  if (!markdown.includes('|')) return markdown
  const lines = markdown.split(/\r?\n/)
  const out: string[] = []
  let fence: string | undefined
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const marker = /^\s*(```|~~~)/.exec(line)?.[1]
    if (marker && (!fence || marker === fence)) fence = fence ? undefined : marker
    if (marker || fence || !line.includes('|') || !lines[i + 1]?.includes('|') || !lines[i + 2]?.includes('|')) {
      out.push(line)
      continue
    }
    const head = cells(line)
    const separator = cells(lines[i + 1])
    if (head.length < 2 || head.length !== separator.length || !separator.every(c => /^:?-{2,}:?$/.test(c))) {
      out.push(line)
      continue
    }
    i++
    while (lines[i + 1]?.includes('|')) {
      const r = cells(lines[++i])
      const lead = r[0] ?? ''
      const rest = r.slice(1).map((c, k) => {
        const label = head[k + 1]
        return c ? (label ? `${label}: ${c}` : c) : ''
      }).filter(Boolean).join(' · ')
      const text = lead && rest ? `${lead} — ${rest}` : lead || rest
      if (text) out.push('• ' + text)
    }
  }
  return out.join('\n')
}
