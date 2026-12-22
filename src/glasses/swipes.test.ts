import { describe, expect, it } from 'vitest'
import { REPEAT_MS, Swipes } from './swipes'

describe('swipe reports', () => {
  it('counts a burst the same way once, and a later swipe again', () => {
    const s = new Swipes()
    expect([0, 80, 160, REPEAT_MS].map(t => s.repeat('down', t))).toEqual([false, true, true, false])
  })

  it('never takes a swipe back for a repeat', () => {
    const s = new Swipes()
    expect(s.repeat('down', 0)).toBe(false)
    expect(s.repeat('up', 50)).toBe(false)
  })

  it('keeps working when the phone sets its clock back', () => {
    const s = new Swipes()
    s.repeat('down', 5000)
    expect(s.repeat('down', 1000)).toBe(false)
    expect(s.reports[0].gap).toBe(0)
  })

  it('keeps the last few, newest first', () => {
    const s = new Swipes()
    for (let i = 0; i < 20; i++) s.repeat('up', i * 1000)
    expect(s.reports).toHaveLength(8)
    expect(s.reports[0]).toMatchObject({ way: 'up', gap: 1000, repeat: false })
  })
})
