/** A glasses menu entry: its numeric id and its label. */
export type MenuItem = [number, string]

/** The firmware takes at most 10 menu items, of 32 UTF-8 bytes each, and rejects the page otherwise. */
export const MENU_LIMIT = 10

/** Thread actions. 12-14 are Allow, Deny and Open alert; 20 up are pages, 40 up quick replies. */
export const MENU_SETTLE = 15
export const MENU_UNDO_SETTLE = 16
export const MENU_SNOOZE = 17
export const MENU_STOP = 18

export const settleItem = (): MenuItem => [MENU_SETTLE, 'Settle']
export const stopItem = (): MenuItem => [MENU_STOP, 'Stop']

/** The highlighted thread on the list. */
export function listActionItems(): MenuItem[] {
  return [settleItem(), [MENU_SNOOZE, 'Snooze until tomorrow']]
}

export const undoItem = (): MenuItem => [MENU_UNDO_SETTLE, 'Undo settle']

/**
 * The thread menu: what matters now (recording, an alert, undo, Stop), then quick replies, then Settle
 * and Pin. Past the ten-item limit only quick replies are dropped.
 */
export function fitMenu(first: MenuItem[], replies: MenuItem[], last: MenuItem[]): MenuItem[] {
  return [...first, ...replies.slice(0, Math.max(0, MENU_LIMIT - first.length - last.length)), ...last]
}

/**
 * The list menu in order: an alert, undo, the highlighted thread's actions, pages, then the general
 * items. If it would pass ten, the general trailing items go first.
 */
export function listMenu(alert: MenuItem[], undo: MenuItem[], actions: MenuItem[], pages: MenuItem[], tail: MenuItem[]): MenuItem[] {
  return [...alert, ...undo, ...actions, ...pages, ...tail].slice(0, MENU_LIMIT)
}
