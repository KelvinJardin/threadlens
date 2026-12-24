/** A stand-in for the phone's <audio>: play and pause fire the events a web view would. */
export class FakeAudio extends EventTarget {
  src = ''
  preload = ''
  playbackRate = 1
  currentTime = 0
  paused = true
  ended = false
  async play() { this.paused = false; this.dispatchEvent(new Event('playing')) }
  pause() { if (!this.paused) { this.paused = true; this.dispatchEvent(new Event('pause')) } }
  removeAttribute() { this.src = '' }
  load() {}
  /** Plays to the end. */
  end() { this.ended = true; this.dispatchEvent(new Event('ended')) }
}
