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

/** The menu in the order set on the phone. `rank` is an item's place in it, lowest first; equal ones stay as they were. */
export function sortMenu(menu: MenuItem[], rank: (id: number) => number): MenuItem[] {
  return [...menu].sort(([a], [b]) => rank(a) - rank(b))
}

/**
 * The menu with the item picked last time at the top, near where the glasses open it on a new page: they
 * cannot be told to start on another item. Items in `urgent` stay above it. An item is the same one only with the same
 * label, so "Unpin thread" does not take the place of "Pin thread".
 */
export function lastPickFirst(menu: MenuItem[], last: MenuItem | undefined, urgent: ReadonlySet<number>): MenuItem[] {
  const at = last ? menu.findIndex(([id, name]) => id === last[0] && name === last[1]) : -1
  if (at < 0) return menu
  const rest = menu.filter((_, i) => i !== at)
  const top = rest.findIndex(([id]) => !urgent.has(id))
  const place = top < 0 ? rest.length : top
  return [...rest.slice(0, place), menu[at], ...rest.slice(place)]
}
