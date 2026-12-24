import { expect, it, vi } from 'vitest'
import { Speed } from './speed'

it('times calls, also ones that fail, and keeps the first list time', async () => {
  const speed = new Speed()
  const heard = vi.fn()
  const off = speed.subscribe(heard)
  expect(await speed.time('text', async () => 'drawn')).toBe('drawn')
  await expect(speed.time('text', async () => { throw new Error('gone') })).rejects.toThrow('gone')
  await speed.time('page', async () => true)
  expect(speed.report.text.count).toBe(2)
  expect(speed.report.text.worst).toBeLessThanOrEqual(speed.report.text.total)
  expect(speed.report.page.count).toBe(1)
  speed.listShown()
  const first = speed.report.firstListMs
  speed.listShown()
  expect(speed.report.firstListMs).toBe(first)
  expect(heard).toHaveBeenCalledTimes(4)
  off()
  await speed.time('page', async () => true)
  expect(heard).toHaveBeenCalledTimes(4)
})
