// @ts-expect-error pngjs ships no types
import { PNG } from 'pngjs'
import { describe, expect, it } from 'vitest'
import { pixelText, placeSquares } from './pixels'

/** The picture as rows of dots, one per two display pixels. */
function dots(text: string, w: number, h: number, align?: 'left' | 'right') {
  const { png } = pixelText(text, w, h, align)
  const image = PNG.sync.read(Buffer.from(png))
  expect([image.width, image.height]).toEqual([w, h])
  return Array.from({ length: h / 2 }, (_, y) => Array.from({ length: w / 2 }, (_, x) => (image.data[(y * 2 * w + x * 2) * 4] ? '#' : '.')).join(''))
}

describe('pixel numbers', () => {
  it('draws digits a PNG reader can read back', () => {
    expect(dots('14', 24, 20)).toEqual([
      '............', '..#...#...#.', '.##...#...#.', '..#...#...#.', '..#....####.',
      '..#.......#.', '..#.......#.', '..#.......#.', '.###......#.', '............',
    ])
  })
  it('sits against the right edge when asked', () => {
    expect(dots('1', 40, 20, 'right')[8].endsWith('.###.')).toBe(true)
  })
  it('drops a digit that does not fit rather than cutting it, and skips what it cannot draw', () => {
    expect(dots('11', 20, 20)).toEqual(dots('1', 20, 20))
    expect(dots('é1', 20, 20)).toEqual(dots('1', 20, 20))
  })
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
