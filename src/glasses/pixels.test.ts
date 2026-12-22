// @ts-expect-error pngjs ships no types
import { PNG } from 'pngjs'
import { describe, expect, it } from 'vitest'
import { placeSquares } from './pixels'

describe('place squares', () => {
  it('marks your place with same-size squares, the current one bright', () => {
    const levels = (count: number, at: number, w: number, h: number) => {
      const image = PNG.sync.read(Buffer.from(placeSquares(count, at, w, h).png))
      return Array.from({ length: Math.max(w, h) }, (_, i) => image.data[(w > h ? (h / 2) * w + i : i * w + w / 2) * 4]).filter((v, i, all) => v && !all[i - 1])
    }
    expect(levels(3, 1, 20, 120)).toEqual([40, 255, 40])
    expect(levels(4, 3, 48, 24)).toEqual([40, 40, 40, 255])
    expect(levels(30, 29, 20, 120)).toEqual([...Array(9).fill(40), 255])
  })
})
