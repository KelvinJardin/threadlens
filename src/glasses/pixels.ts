export interface Picture { key: string; png: Uint8Array; w: number; h: number }

const SQUARE = 4
/** From one place square to the next. */
export const SQUARE_PITCH = 12
const FAINT = 40

/** Your place among `count` things: small squares, the current one bright, like the glasses' own dashboard. */
export function placeSquares(count: number, at: number, w: number, h: number): Picture {
  const pixels = new Uint8Array(w * h)
  const down = h > w
  const shown = Math.min(count, Math.floor((down ? h : w) / SQUARE_PITCH))
  const first = Math.max(0, Math.min(at - Math.floor(shown / 2), count - shown))
  const start = Math.floor(((down ? h : w) - (shown - 1) * SQUARE_PITCH - SQUARE) / 2)
  const across = Math.floor(((down ? w : h) - SQUARE) / 2)
  for (let i = 0; i < shown; i++) {
    const along = start + i * SQUARE_PITCH
    const [x, y] = down ? [across, along] : [along, across]
    for (let dy = 0; dy < SQUARE; dy++) pixels.fill(first + i === at ? 255 : FAINT, (y + dy) * w + x, (y + dy) * w + x + SQUARE)
  }
  return { key: `${count}:${at}`, png: grayPng(pixels, w, h), w, h }
}

const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

/** An 8-bit greyscale PNG, stored without compression: these are a few kilobytes and must not wait on a canvas. */
export function grayPng(pixels: Uint8Array, w: number, h: number): Uint8Array {
  const raw = new Uint8Array((w + 1) * h)
  for (let y = 0; y < h; y++) raw.set(pixels.subarray(y * w, (y + 1) * w), y * (w + 1) + 1)
  if (raw.length > 0xffff) throw new Error('Picture too large')
  let a = 1, b = 0
  for (const byte of raw) { a = (a + byte) % 65521; b = (b + a) % 65521 }
  const u32 = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]
  const chunk = (type: string, data: number[]) => {
    const body = [...type].map(c => c.charCodeAt(0)).concat(data)
    let crc = 0xffffffff
    for (const byte of body) crc = CRC[(crc ^ byte) & 255] ^ (crc >>> 8)
    return [...u32(data.length), ...body, ...u32((crc ^ 0xffffffff) >>> 0)]
  }
  const len = raw.length
  return new Uint8Array([
    0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
    ...chunk('IHDR', [...u32(w), ...u32(h), 8, 0, 0, 0, 0]),
    ...chunk('IDAT', [0x78, 0x01, 1, len & 255, len >>> 8, ~len & 255, (~len >>> 8) & 255, ...raw, ...u32(((b << 16) | a) >>> 0)]),
    ...chunk('IEND', []),
  ])
}
