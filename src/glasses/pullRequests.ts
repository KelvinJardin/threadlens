import type { PullRequestLink } from '../t3/types'

/**
 * Where a pull request stands, in the thread list's symbols:
 * ■ a check failed, ★ needs you (changes requested or a conflict), ▶ checks running, ☆ open and waiting
 * (a draft, or not reviewed yet), ● ready to merge, ○ merged, □ closed. Empty while T3 does not know yet.
 */
export function pullRequestMark(pr: PullRequestLink): string {
  const s = pr.snapshot
  if (!s) return ''
  if (s.state === 'merged') return '○'
  if (s.state === 'closed') return '□'
  if (s.checksState === 'failing') return '■'
  if (s.reviewDecision === 'changes-requested' || s.mergeability === 'conflicting') return '★'
  if (s.checksState === 'pending') return '▶'
  if (s.isDraft || s.reviewDecision === 'review-required') return '☆'
  // Without checks, only the host's own word that it can merge makes it ready.
  return s.checksState === 'passing' || s.mergeability === 'mergeable' ? '●' : '☆'
}

/** What to show first when a thread has several: whatever needs attention, then open, then finished. */
const ORDER = ['■', '★', '▶', '☆', '', '●', '○', '□']

/** A thread's pull request in a few characters, like `■ #31`, with `+2` for other open ones. Empty without any. */
export function pullRequestLabel(links: PullRequestLink[] | undefined): string {
  const prs = (links ?? []).filter(pr => pr.source !== 'stack-dismissed')
    .map(pr => ({ number: pr.number, mark: pullRequestMark(pr) }))
    .sort((a, b) => ORDER.indexOf(a.mark) - ORDER.indexOf(b.mark) || b.number - a.number)
  const [first, ...rest] = prs
  if (!first) return ''
  const more = rest.filter(pr => pr.mark !== '○' && pr.mark !== '□').length
  return `${first.mark} #${first.number}${more ? ` +${more}` : ''}`.trim()
}
