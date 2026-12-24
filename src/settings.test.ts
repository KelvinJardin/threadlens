import { describe, expect, it } from 'vitest'
import { OLD_VOICE_PROMPTS } from './config'
import { DEFAULT_SETTINGS, loadSettings, normalizeSettings, saveSettings, spokenText, voiceText } from './settings'
import type { Store } from './t3/session'

const memory = (): Store => {
  const data = new Map<string, string>()
  return { get: async k => data.get(k) ?? null, set: async (k, v) => void data.set(k, v), remove: async k => void data.delete(k) }
}

const note = DEFAULT_SETTINGS.voiceNote

describe('voiceText', () => {
  it('adds how much reply fits, more when compact', () => {
    const a = voiceText({ voicePrompt: 'Hi.', voiceNote: note, density: 'comfortable' })
    const b = voiceText({ voicePrompt: 'Hi.', voiceNote: note, density: 'compact' })
    expect(a).toMatch(/^Hi\.\n\n.*6 lines of 50 characters \(roughly 300/)
    expect(b).toMatch(/8 lines of 50 characters \(roughly 400/)
  })

  it('uses the default instructions when they are empty', () => {
    expect(voiceText({ voicePrompt: ' ', voiceNote: '', density: 'compact' })).toBe(DEFAULT_SETTINGS.voicePrompt)
  })
})

describe('spokenText', () => {
  it('sends the words first, then how much reply fits', () => {
    expect(spokenText('Ship it.', { voiceNote: note, density: 'compact' })).toMatch(/^Ship it\.\n\nI read your reply on small glasses that fit about 8 lines/)
  })

  it('uses your own note, with {lines} and {chars} filled in, or none', () => {
    expect(spokenText('Go.', { voiceNote: 'Max {lines} lines / {chars} chars.', density: 'comfortable' })).toBe('Go.\n\nMax 6 lines / 300 chars.')
    expect(spokenText('Go.', { voiceNote: '', density: 'compact' })).toBe('Go.')
  })
})

describe('voiceNote', () => {
  it('defaults to the reply-length note, and can be emptied', () => {
    expect(normalizeSettings({}).voiceNote).toBe(DEFAULT_SETTINGS.voiceNote)
    expect(normalizeSettings({ voiceNote: '  ' }).voiceNote).toBe('')
    expect(normalizeSettings({ voiceNote: 'Be brief.' }).voiceNote).toBe('Be brief.')
  })
})

describe('transcribeOnServer', () => {
  it('is on unless turned off', () => {
    expect(normalizeSettings({}).transcribeOnServer).toBe(true)
    expect(normalizeSettings({ transcribeOnServer: false }).transcribeOnServer).toBe(false)
    expect(normalizeSettings({ transcribeOnServer: 'no' }).transcribeOnServer).toBe(true)
  })
})

describe('settings', () => {
  it('defaults new installs to Auto and respects saved permission choices', () => {
    expect(DEFAULT_SETTINGS.runtimeMode).toBe('auto')
    expect(normalizeSettings({}).runtimeMode).toBe('auto')
    expect(normalizeSettings({ runtimeMode: 'approval-required' }).runtimeMode).toBe('approval-required')
    expect(normalizeSettings({ runtimeMode: 'full-access' }).runtimeMode).toBe('full-access')
  })
  it('opens on what waits on you only when turned on', () => {
    expect(normalizeSettings({}).alerts.openOnAsk).toBe(false)
    expect(normalizeSettings({ alerts: { openOnAsk: true } }).alerts.openOnAsk).toBe(true)
  })
  it('falls back to defaults for missing or junk input', () => {
    expect(normalizeSettings(undefined)).toEqual(DEFAULT_SETTINGS)
    expect(normalizeSettings('nope')).toEqual(DEFAULT_SETTINGS)
    expect(normalizeSettings({ runtimeMode: 'yolo', projectId: '' })).toEqual(DEFAULT_SETTINGS)
  })
  it('keeps valid values and trims an empty voice prompt back to the default', () => {
    const s = normalizeSettings({ projectId: 'p1', instanceId: 'codex', model: 'm', runtimeMode: 'auto', voicePrompt: '   ' })
    expect(s).toMatchObject({ projectId: 'p1', instanceId: 'codex', model: 'm', runtimeMode: 'auto' })
    expect(s.voicePrompt).toBe(DEFAULT_SETTINGS.voicePrompt)
  })
  it('keeps a valid send delay (including off) and resets anything else to the default', () => {
    expect(normalizeSettings({ sendDelay: 0 }).sendDelay).toBe(0)
    expect(normalizeSettings({ sendDelay: 10 }).sendDelay).toBe(10)
    expect(normalizeSettings({ sendDelay: 7 }).sendDelay).toBe(DEFAULT_SETTINGS.sendDelay)
    expect(normalizeSettings({}).sendDelay).toBe(3)
  })

  it('keeps the longest message when it is one of the choices, otherwise the default', () => {
    expect(normalizeSettings({ maxRecordSeconds: 600 }).maxRecordSeconds).toBe(600)
    expect(normalizeSettings({ maxRecordSeconds: 9999 }).maxRecordSeconds).toBe(180)
    expect(normalizeSettings({}).maxRecordSeconds).toBe(180)
  })
  it('keeps chosen list fields in display order, drops junk, and allows none', () => {
    expect(normalizeSettings({}).listFields).toEqual(['activity', 'machine'])
    expect(normalizeSettings({ listFields: ['machine', 'reply', 'nope', 'reply'] }).listFields).toEqual(['reply', 'machine'])
    expect(normalizeSettings({ listFields: [] }).listFields).toEqual([])
    expect(normalizeSettings({ listFields: 'activity' }).listFields).toEqual(['activity', 'machine'])
  })
  it('enables every built-in page by default and opens on Threads', () => {
    expect(normalizeSettings({}).pages).toEqual(['pinned', 'dashboard', 'usage', 'tasks'])
    expect(normalizeSettings({}).startPage).toBe('pinned')
  })
  it('switches on the Scheduled tasks page for settings saved before it existed', () => {
    expect(normalizeSettings({ pages: ['pinned', 'usage'] }).pages).toEqual(['pinned', 'usage', 'tasks'])
    expect(normalizeSettings({ pages: ['pinned'], alerts: {} }).pages).toEqual(['pinned'])
  })
  it('turns a saved Chats page into Threads, which now lists both', () => {
    expect(normalizeSettings({ pages: ['pinned', 'chats', 'usage'], startPage: 'chats', alerts: {} })).toMatchObject({ pages: ['pinned', 'usage'], startPage: 'pinned' })
    expect(normalizeSettings({ pages: ['chats'], startPage: 'chats', alerts: {} })).toMatchObject({ pages: ['pinned'], startPage: 'pinned' })
  })
  it('keeps at least one page, a valid start page, and thread pages that are known', () => {
    expect(normalizeSettings({ pages: [], alerts: {} }).pages).toEqual(['pinned'])
    expect(normalizeSettings({ pages: ['usage', 'dashboard'], startPage: 'pinned', alerts: {} })).toMatchObject({ pages: ['dashboard', 'usage'], startPage: 'dashboard' })
    const threadPages = [{ machineId: 'm', threadId: 't', title: 'PRs' }, { machineId: 'm', threadId: 't', title: 'dupe' }, { threadId: 'bad' }]
    const s = normalizeSettings({ pages: ['thread:m:t', 'thread:m:gone', 'pinned'], threadPages, startPage: 'thread:m:t', alerts: {} })
    expect(s.threadPages).toEqual([{ id: 'thread:m:t', machineId: 'm', threadId: 't', title: 'PRs', updates: 'timer' }])
    expect(s.pages).toEqual(['pinned', 'thread:m:t'])
    expect(s.startPage).toBe('thread:m:t')
  })
  it('shows per-model limits unless switched off', () => {
    expect(normalizeSettings({}).perModelLimits).toBe(true)
    expect(normalizeSettings({ perModelLimits: false }).perModelLimits).toBe(false)
    expect(normalizeSettings({ perModelLimits: 'no' }).perModelLimits).toBe(true)
  })
  it('shows T3 groups unless switched off', () => {
    expect(normalizeSettings({}).threadGroups).toBe(true)
    expect(normalizeSettings({ threadGroups: false }).threadGroups).toBe(false)
  })
  it('groups threads by project only when switched on', () => {
    expect(normalizeSettings({}).groupByProject).toBe(false)
    expect(normalizeSettings({ groupByProject: true }).groupByProject).toBe(true)
    expect(normalizeSettings({ groupByProject: 'yes' }).groupByProject).toBe(false)
  })
  it('defaults to comfortable density and keeps compact', () => {
    expect(normalizeSettings({}).density).toBe('comfortable')
    expect(normalizeSettings({ density: 'compact' }).density).toBe('compact')
    expect(normalizeSettings({ density: 'huge' }).density).toBe('comfortable')
  })
  it('scrolls by lines unless page turns are chosen', () => {
    expect(normalizeSettings({}).scrollBy).toBe('line')
    expect(normalizeSettings({ scrollBy: 'page' }).scrollBy).toBe('page')
    expect(normalizeSettings({ scrollBy: 'huge' }).scrollBy).toBe('line')
  })
  it('moves one thread a swipe unless two or three are chosen', () => {
    expect(normalizeSettings({}).listStep).toBe(1)
    expect(normalizeSettings({ listStep: 3 }).listStep).toBe(3)
    for (const listStep of [0, 9, '2', 1.5]) expect(normalizeSettings({ listStep }).listStep).toBe(1)
  })
  it('upgrades a saved copy of an old default prompt, but keeps custom prompts', () => {
    expect(normalizeSettings({ voicePrompt: OLD_VOICE_PROMPTS[0] }).voicePrompt).toBe(DEFAULT_SETTINGS.voicePrompt)
    expect(normalizeSettings({ voicePrompt: 'mine' }).voicePrompt).toBe('mine')
  })
  it('round-trips through the store and survives corrupt storage', async () => {
    const store = memory()
    expect(await loadSettings(store)).toEqual(DEFAULT_SETTINGS)
    await saveSettings(store, { ...DEFAULT_SETTINGS, projectId: 'x', model: 'y' })
    expect((await loadSettings(store)).projectId).toBe('x')
    await store.set('t3g2.settings', '{broken')
    expect(await loadSettings(store)).toEqual(DEFAULT_SETTINGS)
  })
})
