import { describe, expect, it } from 'vitest'
import { shellThread } from '../../test/t3Server'
import { offered } from './suggestion'

describe('the suggestion to offer', () => {
  const next = { runId: 'r1', text: ' commit\nthis ' }
  const done = shellThread('a', { latestRunId: 'r1' })

  it('is one line, for the run that just finished', () => {
    expect(offered(next, done)).toBe('commit this')
  })

  it.each([
    ['another run has started since', { latestRunId: 'r2' }],
    ['the thread is working', { activityRunStatus: 'running' }],
    ['the run failed', { status: 'failed' as const }],
    ['the agent is asking something', { pendingRuntimeRequest: { kind: 'approval' } }],
  ])('is dropped when %s', (_, change) => {
    expect(offered(next, { ...done, ...change })).toBeNull()
  })

  it('is nothing without a suggestion, words or a thread', () => {
    expect(offered(null, done)).toBeNull()
    expect(offered({ runId: 'r1', text: ' ' }, done)).toBeNull()
    expect(offered(next, undefined)).toBeNull()
  })
})
