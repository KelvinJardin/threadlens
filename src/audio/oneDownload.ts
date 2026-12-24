const MP3 = 'audio/mpeg'
/** How long to wait before giving the player more, when its buffer is full. */
const FULL_RETRY_MS = 5000

/** Audio that plays while it downloads, and is whole in `audio()` once it has. */
export interface OneDownload {
  /** For the player. */
  url: string
  /** All of the audio once it has come, or null when it broke off. */
  whole: Promise<Blob | null>
  /** Nothing plays it any more: frees the URL. The download goes on, so that `whole` still comes. */
  release: () => void
  /** Stops the download too. */
  abort: () => void
}

function bytesOf(text: string): Uint8Array<ArrayBuffer> {
  const bytes = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i) & 0xff
  return bytes
}

/**
 * Downloads an MP3 stream once, handing it to the player as it arrives, so the audio played is also
 * the copy that is kept. Null where the web view cannot do that (iPhone): play the URL itself then.
 */
export function oneDownload(source: string): OneDownload | null {
  if (typeof MediaSource === 'undefined' || !MediaSource.isTypeSupported(MP3)) return null
  const media = new MediaSource()
  const url = URL.createObjectURL(media)
  // XMLHttpRequest, not net.fetch: inside the Even app that is a native bridge that may not carry
  // binary bodies. As text in this charset, each character is one byte and can be read as it arrives.
  const xhr = new XMLHttpRequest()
  const parts: Uint8Array<ArrayBuffer>[] = []
  let read = 0
  let given = 0
  let state: 'coming' | 'whole' | 'broken' = 'coming'
  let released = false
  let buffer: SourceBuffer | null = null
  let arrived!: (audio: Blob | null) => void
  const whole = new Promise<Blob | null>(resolve => { arrived = resolve })
  let retry: ReturnType<typeof setTimeout> | undefined

  const feed = () => {
    clearTimeout(retry)
    if (released || !buffer || buffer.updating || media.readyState !== 'open') return
    // A broken stream must fail the player, not end as if it were complete.
    if (state === 'broken') return media.endOfStream('network')
    if (given < parts.length) {
      try {
        buffer.appendBuffer(parts[given])
        given++
      } catch {
        // Full: what has been played is dropped to make room as it plays on.
        retry = setTimeout(feed, FULL_RETRY_MS)
      }
    } else if (state === 'whole') media.endOfStream()
  }
  const take = () => {
    if (xhr.status !== 200 || xhr.responseText.length <= read) return
    parts.push(bytesOf(xhr.responseText.slice(read)))
    read = xhr.responseText.length
    feed()
  }

  media.addEventListener('sourceopen', () => {
    if (buffer || released) return
    buffer = media.addSourceBuffer(MP3)
    buffer.addEventListener('updateend', feed)
    feed()
  })
  xhr.open('GET', source)
  xhr.overrideMimeType('text/plain; charset=x-user-defined')
  xhr.onprogress = take
  xhr.onload = () => {
    take()
    state = read ? 'whole' : 'broken'
    arrived(read ? new Blob(parts, { type: MP3 }) : null)
    feed()
  }
  xhr.onerror = () => { state = 'broken'; arrived(null); feed() }
  xhr.send()

  const release = () => {
    if (released) return
    released = true
    clearTimeout(retry)
    URL.revokeObjectURL(url)
  }
  const abort = () => {
    release()
    if (state !== 'coming') return
    state = 'broken'
    xhr.abort()
    arrived(null)
  }
  return { url, whole, release, abort }
}
