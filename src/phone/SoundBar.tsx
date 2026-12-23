import { useSyncExternalStore } from 'react'
import { IcEditCross, IcEditPause, IcEditPlay, IcStatusSpeakerOff, IcStatusSpeakerOn } from 'even-toolkit/web/icons/svg-icons'
import { speaker } from '../audio/speaker'

/** Re-renders when the speaker starts, stops, or is turned on. */
export function useSpeaker() {
  useSyncExternalStore(listener => speaker.onChange(listener), () => `${speaker.state}|${speaker.paused}|${speaker.ready}`)
  return speaker
}

/**
 * Always at the top of the phone page while read aloud is on. The phone only lets this page play sound
 * after a tap on its screen, so "Turn on sound" is that tap; Stop ends a reading started from the glasses.
 */
export function SoundBar() {
  const s = useSpeaker()
  if (s.busy) {
    const PauseOrPlay = s.paused ? IcEditPlay : IcEditPause
    return (
      <div className="mb-1.5 flex items-stretch overflow-hidden rounded-[6px] bg-surface">
        <div className="flex min-w-0 flex-1 items-center gap-4 py-4 pl-4">
          <IcStatusSpeakerOn width={24} height={24} className="shrink-0" />
          <Words title={s.paused ? 'Paused' : s.state === 'loading' ? 'Getting the voice…' : 'Reading aloud'} detail={s.label} />
        </div>
        <button type="button" aria-label={s.paused ? 'Resume reading' : 'Pause reading'} onClick={() => void s.togglePause().catch(() => {})} className={ICON_BUTTON}><PauseOrPlay width={24} height={24} /></button>
        <button type="button" aria-label="Stop reading" onClick={() => s.stop()} className={ICON_BUTTON}><IcEditCross width={24} height={24} /></button>
      </div>
    )
  }
  if (s.ready) return null
  return (
    <button type="button" onClick={() => void s.unlock()} className="mb-1.5 flex w-full cursor-pointer items-center gap-4 rounded-[6px] bg-surface p-4 text-left text-text active:bg-surface-light">
      <IcStatusSpeakerOff width={24} height={24} className="shrink-0" />
      <Words title="Turn on sound" detail="Tap once each time the app opens." />
    </button>
  )
}

const ICON_BUTTON = 'flex w-12 shrink-0 cursor-pointer items-center justify-center text-text active:bg-surface-light'

/** A row's title over its explanation, as in the thread list. */
function Words({ title, detail }: { title: string; detail: string }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block truncate text-[15px] tracking-[-0.15px]">{title}</span>
      {detail && <span className="mt-1 line-clamp-2 text-[13px] text-text-dim">{detail}</span>}
    </span>
  )
}
