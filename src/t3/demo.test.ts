import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS } from '../settings'
import type { ThreadLive } from './activity'
import { DemoMachine } from './demo'

const net = { fetch: () => { throw new Error('demo must not touch the network') }, WebSocket: class {}, inEven: false } as never

describe('DemoMachine', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('shows pinned threads, one running and one waiting on you, without any network', () => {
    const demo = new DemoMachine(net, () => {})
    demo.start()
    const pinned = demo.pinned()
    expect(pinned.length).toBeGreaterThanOrEqual(3)
    expect(pinned.some(t => t.status === 'running' && t.runStartedAt)).toBe(true)
    expect(pinned.some(t => t.needsInput)).toBe(true)
    expect(demo.link).toBe('live')
    demo.stop()
  })

  it('moves a thread between Chats and Pinned without touching the network', async () => {
    const demo = new DemoMachine(net, () => {})
    await demo.setPinned('o1', true)
    expect(demo.isPinned('o1')).toBe(true)
    expect(demo.pinned().some(t => t.id === 'o1')).toBe(true)
    await demo.setPinned('o1', false)
    expect(demo.others().some(t => t.id === 'o1')).toBe(true)
  })

  it('reports changing activity on the running thread', async () => {
    const demo = new DemoMachine(net, () => {})
    demo.start()
    const seen: string[] = []
    demo.openThread('d1', live => { if (live.steps[0]) seen.push(live.steps[0].label) })
    await vi.advanceTimersByTimeAsync(8_000)
    expect(new Set(seen).size).toBeGreaterThan(1)
    demo.stop()
  })

  it('answers a voice message with a reply that streams in and then completes', async () => {
    const demo = new DemoMachine(net, () => {})
    demo.start()
    let last: ThreadLive | null = null
    demo.openThread('d3', live => { last = live })
    await demo.sendVoice({ id: 'd3' })
    expect(demo.thread('d3')?.status).toBe('running')
    await vi.advanceTimersByTimeAsync(10_000)
    const messages = (last as unknown as ThreadLive).messages
    expect(messages.at(-2)?.text).toBe('(voice message)')
    expect(messages.at(-1)).toMatchObject({ role: 'assistant', streaming: false })
    expect(messages.at(-1)?.text).toContain('demo mode')
    expect(demo.thread('d3')?.status).toBe('completed')
    demo.stop()
  })

  it('starts a new thread that the feed can find', async () => {
    const demo = new DemoMachine(net, () => {})
    demo.start()
    const id = await demo.launch({ settings: DEFAULT_SETTINGS, title: 'Glasses test', text: 'x' })
    expect(demo.thread(id)?.title).toBe('Glasses test')
    await vi.advanceTimersByTimeAsync(10_000)
    expect(demo.thread(id)?.status).toBe('completed')
    demo.stop()
  })

  it('has a question and an approval to answer, and clears them when answered', async () => {
    const demo = new DemoMachine(net, () => {})
    demo.start()
    let live: ThreadLive | null = null
    demo.openThread('d7', l => { live = l })
    await vi.advanceTimersByTimeAsync(10)
    const request = (live as unknown as ThreadLive).requests[0]
    expect(request.kind).toBe('question')
    await demo.respond('d7', request.requestId, { answers: { lib: 'Visx', charts: ['Line', 'Bar'] } })
    expect((live as unknown as ThreadLive).requests).toEqual([])
    expect((live as unknown as ThreadLive).messages.some(m => m.text === 'Visx · Line, Bar')).toBe(true)
    expect(demo.thread('d7')?.needsInput).toBe(false)

    demo.openThread('d2', l => { live = l })
    await vi.advanceTimersByTimeAsync(10)
    expect((live as unknown as ThreadLive).requests[0]).toMatchObject({ kind: 'approval', what: 'Run a command?' })
    demo.stop()
  })

  it('settles, snoozes and stops threads the way the server does', async () => {
    const demo = new DemoMachine(net, () => {})
    demo.start()
    expect(demo.thread('d3')).toBeDefined()

    await demo.settleThread('d3')
    expect(demo.pinned().some(t => t.id === 'd3')).toBe(false)
    expect(demo.thread('d3')?.status).toBe('completed')
    await demo.unsettleThread('d3')
    expect(demo.pinned().some(t => t.id === 'd3')).toBe(true)

    await demo.snoozeThread('d3', new Date(Date.now() + 60_000).toISOString())
    expect(demo.pinned().some(t => t.id === 'd3')).toBe(false)

    await demo.stopThread('d1')
    expect(demo.thread('d1')?.runStartedAt).toBeNull()
    expect(demo.thread('d1')?.status).toBe('interrupted')
    demo.stop()
  })
})
