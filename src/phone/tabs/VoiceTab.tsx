import { useEffect, useMemo, useState } from 'react'
import { Button } from 'even-toolkit/web/button'
import { Input } from 'even-toolkit/web/input'
import { SEND_DELAYS } from '../../audio/hold'
import { RECORD_LIMITS } from '../../config'
import type { Fleet, FleetState } from '../../fleet'
import { DEFAULT_QUICK_REPLIES, DEFAULT_SETTINGS, MAX_QUICK_REPLIES, MAX_QUICK_REPLY, REPLY_FIT, RUNTIME_MODES, type RuntimeMode } from '../../settings'
import { SCRATCH } from '../../t3/launch'
import type { ServerConfig } from '../../t3/serverConfig'
import { GrowingTextarea, ResetButton, Row, Section, Select, ToggleRow } from '../ui'

/** The canned replies offered in the thread menu on the glasses. Saved a moment after you stop typing. */
function QuickReplies({ fleet, saved }: { fleet: Fleet; saved: string[] }) {
  const [items, setItems] = useState(saved)
  useEffect(() => setItems(saved), [saved])
  useEffect(() => {
    const cleaned = items.map(i => i.trim()).filter(Boolean)
    if (cleaned.join('\u0000') === saved.join('\u0000')) return
    const timer = setTimeout(() => void fleet.updateSettings({ quickReplies: cleaned }), 600)
    return () => clearTimeout(timer)
  }, [fleet, items, saved])
  const change = (at: number, text: string) => setItems(list => list.map((x, i) => (i === at ? text : x)))
  return (
    <Section
      label="Quick replies"
      note={`Up to ${MAX_QUICK_REPLIES}, in the menu of each thread on the glasses. To see T3’s own suggestion above them, turn on Suggest next prompt in T3 under Settings → Labs, then reopen Thread Lens.`}
      action={items.join() !== DEFAULT_QUICK_REPLIES.join() && <ResetButton onClick={() => setItems([...DEFAULT_QUICK_REPLIES])} />}
    >
      {items.map((text, i) => (
        <div key={i} className="bg-surface px-4 py-2 flex items-center gap-3">
          <Input value={text} maxLength={MAX_QUICK_REPLY} onChange={e => change(i, e.target.value)} aria-label={`Quick reply ${i + 1}`} className="min-w-0 flex-1" />
          <Button size="sm" variant="ghost" onClick={() => setItems(list => list.filter((_, j) => j !== i))}>Remove</Button>
        </div>
      ))}
      {items.length < MAX_QUICK_REPLIES && (
        <div className="bg-surface px-4 py-2 flex justify-end"><Button size="sm" variant="secondary" onClick={() => setItems(list => [...list, ''])}>Add a reply</Button></div>
      )}
    </Section>
  )
}

/** Talking to threads: how voice messages go out, the canned replies, and what new threads start with. */
export function VoiceTab({ fleet, state }: { fleet: Fleet; state: FleetState }) {
  const s = state.settings
  const machine = fleet.defaultMachine
  const multi = state.machines.length > 1
  const readOnly = state.machines.find(m => m.id === machine?.id && !m.canOperate)

  const [voice, setVoice] = useState(s.voicePrompt)
  useEffect(() => setVoice(s.voicePrompt), [s.voicePrompt])
  useEffect(() => {
    if (voice === s.voicePrompt) return
    const timer = setTimeout(() => void fleet.updateSettings({ voicePrompt: voice }), 500)
    return () => clearTimeout(timer)
  }, [fleet, voice, s.voicePrompt])

  const [note, setNote] = useState(s.voiceNote)
  useEffect(() => setNote(s.voiceNote), [s.voiceNote])
  useEffect(() => {
    if (note === s.voiceNote) return
    const timer = setTimeout(() => void fleet.updateSettings({ voiceNote: note }), 500)
    return () => clearTimeout(timer)
  }, [fleet, note, s.voiceNote])
  const fit = REPLY_FIT[s.density]

  const [config, setConfig] = useState<ServerConfig | null>(null)
  const [configError, setConfigError] = useState('')
  useEffect(() => {
    setConfig(null)
    setConfigError('')
    if (!machine) return
    let live = true
    machine.config().then(c => live && setConfig(c), e => live && setConfigError(e instanceof Error ? e.message : String(e)))
    return () => { live = false }
  }, [machine])

  const projectOptions = [
    { value: SCRATCH, label: 'No project' },
    ...(machine?.projects() ?? []).map(p => ({ value: p.id, label: p.title })),
  ]
  const modelOptions = useMemo(() => [
    { value: '', label: config?.defaultModel ? `Default (${config.defaultModel.model})` : 'Server default' },
    ...(config?.models ?? []).map(m => ({ value: `${m.instanceId}\u0000${m.slug}`, label: `${m.name} · ${m.provider}` })),
  ], [config])

  return (
    <>
      <Section label="Voice messages">
        <ToggleRow
          label="Transcribe on my T3 machine"
          hint="Uses the speech model on your T3 server (Settings → Voice in T3). If this is off or fails, the agent gets the recording instead."
          checked={s.transcribeOnServer}
          onChange={transcribeOnServer => void fleet.updateSettings({ transcribeOnServer })}
        />
        <ToggleRow
          label="Review before sending"
          hint="Letting go stops the recording. Tap to send it, double tap to discard it, or hold to add more."
          checked={s.reviewBeforeSend}
          onChange={reviewBeforeSend => void fleet.updateSettings({ reviewBeforeSend })}
        />
        <Row label="Time to cancel" hint="Swipe to send sooner. Tap, then hold, to cancel.">
          <Select title="Time to cancel"
            value={String(s.sendDelay)}
            options={SEND_DELAYS.map(v => ({ value: String(v), label: v === 0 ? 'Send right away' : `${v} second${v === 1 ? '' : 's'}` }))}
            onValueChange={v => void fleet.updateSettings({ sendDelay: Number(v) })}
          />
        </Row>
        <Row label="Longest message" hint={`A recording ${s.reviewBeforeSend ? 'stops for review' : 'stops and sends'} at this length. Long messages take longer to transcribe.`}>
          <Select title="Longest message"
            value={String(s.maxRecordSeconds)}
            options={RECORD_LIMITS.map(v => ({ value: String(v), label: v < 120 ? `${v} seconds` : `${v / 60} minutes` }))}
            onValueChange={v => void fleet.updateSettings({ maxRecordSeconds: Number(v) })}
          />
        </Row>
      </Section>

      <QuickReplies fleet={fleet} saved={s.quickReplies} />

      <Section
        label="Added to voice messages"
        action={note !== DEFAULT_SETTINGS.voiceNote && <ResetButton onClick={() => setNote(DEFAULT_SETTINGS.voiceNote)} />}
        note={`Tells the agent how to write for the glasses. {lines} and {chars} become what fits: now ${fit.lines} lines, ${fit.chars} characters. Leave it empty to send only your words.`}
      >
        <div className="bg-surface p-3">
          <GrowingTextarea value={note} onChange={e => setNote(e.target.value)} rows={4} spellCheck={false} aria-label="Text added to voice messages" />
        </div>
      </Section>

      <Section
        label="Sent with a voice recording"
        action={voice !== DEFAULT_SETTINGS.voicePrompt && <ResetButton onClick={() => setVoice(DEFAULT_SETTINGS.voicePrompt)} />}
        note="Only used when the agent gets the recording. The text above is added after it."
      >
        <div className="bg-surface p-3">
          <GrowingTextarea value={voice} onChange={e => setVoice(e.target.value)} rows={4} spellCheck={false} aria-label="Instructions sent with voice messages" />
        </div>
      </Section>

      {machine && (
        <Section label="New threads from the glasses">
          {multi && (
            <Row label="Machine">
              <Select title="Machine" value={machine.id} options={state.machines.map(m => ({ value: m.id, label: m.label }))} onValueChange={id => void fleet.setDefaultMachine(id)} />
            </Row>
          )}
          <Row label="Project">
            <Select title="Project" value={s.projectId} options={projectOptions} onValueChange={projectId => void fleet.updateSettings({ projectId })} />
          </Row>
          <Row label="Model" hint={configError ? `Couldn't load models: ${configError}` : undefined}>
            <Select title="Model"
              value={s.model ? `${s.instanceId}\u0000${s.model}` : ''}
              options={modelOptions}
              disabled={!config}
              onValueChange={value => {
                const [instanceId = '', model = ''] = value.split('\u0000')
                void fleet.updateSettings({ instanceId, model })
              }}
            />
          </Row>
          <Row label="Permissions">
            <Select title="Permissions" value={s.runtimeMode} options={RUNTIME_MODES} onValueChange={runtimeMode => void fleet.updateSettings({ runtimeMode: runtimeMode as RuntimeMode })} />
          </Row>
          {readOnly && <div className="bg-surface px-4 py-3 text-[13px] text-negative">This machine is paired read-only, so the glasses can watch but not send. Pair it again with operate access.</div>}
        </Section>
      )}
    </>
  )
}
