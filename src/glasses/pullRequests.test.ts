import { describe, expect, it } from 'vitest'
import type { PullRequestLink } from '../t3/types'
import { pullRequestLabel } from './pullRequests'

const pr = (number: number, snapshot: Partial<NonNullable<PullRequestLink['snapshot']>> | null, source = 'created'): PullRequestLink =>
  ({ number, source, snapshot: snapshot && { state: 'open', ...snapshot } })

describe('pullRequestLabel', () => {
  it.each([
    ['■ #7', { checksState: 'failing', reviewDecision: 'changes-requested' }],
    ['★ #7', { checksState: 'pending', reviewDecision: 'changes-requested' }],
    ['★ #7', { checksState: 'passing', mergeability: 'conflicting' }],
    ['▶ #7', { checksState: 'pending', isDraft: true }],
    ['☆ #7', { checksState: 'passing', isDraft: true }],
    ['☆ #7', { checksState: 'passing', reviewDecision: 'review-required' }],
    ['☆ #7', { mergeability: 'unknown' }],
    ['● #7', { checksState: 'passing', reviewDecision: 'approved' }],
    ['● #7', { mergeability: 'mergeable' }],
    ['○ #7', { state: 'merged', checksState: 'failing' }],
    ['□ #7', { state: 'closed' }],
  ])('shows %s for %o', (label, snapshot) => {
    expect(pullRequestLabel([pr(7, snapshot)])).toBe(label)
  })

  it('shows only the number until T3 knows more, and nothing without a pull request', () => {
    expect(pullRequestLabel([pr(7, null)])).toBe('#7')
    expect(pullRequestLabel([])).toBe('')
    expect(pullRequestLabel(undefined)).toBe('')
    expect(pullRequestLabel([pr(7, {}, 'stack-dismissed')])).toBe('')
  })

  it('puts the one that needs attention first and counts the other open ones', () => {
    const merged = pr(1, { state: 'merged' })
    const ready = pr(2, { checksState: 'passing' })
    expect(pullRequestLabel([merged, ready, pr(3, { checksState: 'failing' })])).toBe('■ #3 +1')
    expect(pullRequestLabel([merged, ready])).toBe('● #2')
    expect(pullRequestLabel([merged, pr(4, { state: 'merged' })])).toBe('○ #4')
  })
})
