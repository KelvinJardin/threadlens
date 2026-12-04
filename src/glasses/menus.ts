/** A glasses menu entry: its numeric id and its label. */
export type MenuItem = [number, string]

/** The firmware takes at most 10 menu items, of 32 UTF-8 bytes each, and rejects the page otherwise. */
export const MENU_LIMIT = 10

/** Thread actions. 12-14 are Allow, Deny and Open alert; 20 up are pages, 40 up quick replies. */
export const MENU_SETTLE = 15
export const MENU_UNDO_SETTLE = 16
export const MENU_SNOOZE = 17
export const MENU_STOP = 18

/** Settle always; Stop only while the thread has a running turn. */
export function threadActionItems(running: boolean): MenuItem[] {
  const items: MenuItem[] = [[MENU_SETTLE, 'Settle']]
  if (running) items.push([MENU_STOP, 'Stop'])
  return items
}

/** The highlighted thread on the list. */
export function listActionItems(): MenuItem[] {
  return [[MENU_SETTLE, 'Settle'], [MENU_SNOOZE, 'Snooze until tomorrow']]
}

export const undoItem = (): MenuItem => [MENU_UNDO_SETTLE, 'Undo settle']

/**
 * The thread menu: fixed items first, then quick replies for whatever room the ten-item limit leaves.
 * Settle and Stop are fixed, so they are never the ones dropped.
 */
export function fitMenu(fixed: MenuItem[], trailing: MenuItem[] = []): MenuItem[] {
  return [...fixed, ...trailing.slice(0, Math.max(0, MENU_LIMIT - fixed.length))]
}

/**
 * The list menu in order: an alert, undo, the highlighted thread's actions, pages, then the general
 * items. If it would pass ten, the general trailing items go first.
 */
export function listMenu(alert: MenuItem[], undo: MenuItem[], actions: MenuItem[], pages: MenuItem[], tail: MenuItem[]): MenuItem[] {
  return [...alert, ...undo, ...actions, ...pages, ...tail].slice(0, MENU_LIMIT)
}
