/**
 * The order of the glasses' menus, set on the phone. Each menu has the items below, first to last as the
 * app puts them; an item only shows when it applies. What is urgent (an alert, Allow and Deny, undo, a
 * recording or send in progress) is not listed: it is always at the top.
 */
const LABELS = {
  settle: 'Settle',
  snooze: 'Snooze until tomorrow',
  pin: 'Pin or unpin thread',
  stop: 'Stop',
  suggestion: 'Suggested reply',
  quick: 'Quick replies',
  record: 'Record hands-free',
  waiting: 'Open the next waiting thread',
  readLatest: 'Read latest reply',
  readHere: 'Read from here',
  readPage: 'Read this page',
  autoRead: 'Turn auto-read on or off',
  runTask: 'Run now',
  pauseTask: 'Pause or resume',
  updatePage: 'Update this page',
  refresh: 'Refresh',
  newPage: 'New page by voice',
  'page:dashboard': 'Dashboard',
  'page:pinned': 'Threads',
  'page:usage': 'Usage',
  'page:tasks': 'Scheduled tasks',
  ownPages: 'Your pages',
}
export type MenuKey = keyof typeof LABELS

const PAGE_KEYS: MenuKey[] = ['page:pinned', 'page:dashboard', 'page:usage', 'page:tasks', 'ownPages']
const pagesBut = (page: MenuKey) => PAGE_KEYS.filter(key => key !== page)

const MENUS = {
  list: { label: 'Thread list', items: ['settle', 'snooze', 'pin', ...pagesBut('page:pinned'), 'newPage'] },
  thread: { label: 'Open thread', items: ['record', 'stop', 'waiting', 'readLatest', 'readHere', 'autoRead', 'suggestion', 'quick', 'settle', 'pin'] },
  cards: { label: 'Dashboard', items: [...pagesBut('page:dashboard'), 'refresh'] },
  usage: { label: 'Usage', items: [...pagesBut('page:usage'), 'refresh'] },
  tasks: { label: 'Scheduled tasks', items: ['runTask', 'pauseTask', ...pagesBut('page:tasks'), 'refresh'] },
  tpage: { label: 'Your pages', items: ['readPage', 'record', 'waiting', 'updatePage', ...PAGE_KEYS, 'newPage'] },
} satisfies Record<string, { label: string; items: MenuKey[] }>
export type MenuName = keyof typeof MENUS
export type MenuOrder = Partial<Record<MenuName, MenuKey[]>>

export const MENU_NAMES = Object.keys(MENUS) as MenuName[]
export const menuTitle = (menu: MenuName) => MENUS[menu].label
export const menuItemLabel = (key: MenuKey) => LABELS[key]

/** Every item of a menu in the order set. One added to the app since then goes after the item it normally follows. */
export function menuItems(menu: MenuName, order: MenuOrder): MenuKey[] {
  const normal: MenuKey[] = MENUS[menu].items
  const set = order[menu]
  if (!set) return normal
  const items = [...set]
  for (const [i, key] of normal.entries()) {
    if (!items.includes(key)) items.splice(i ? items.indexOf(normal[i - 1]) + 1 : 0, 0, key)
  }
  return items
}

/** Moves an item one place up (-1) or down (1). */
export function moveItem(menu: MenuName, order: MenuOrder, key: MenuKey, by: -1 | 1): MenuOrder {
  const items = [...menuItems(menu, order)]
  const from = items.indexOf(key)
  const to = from + by
  if (from < 0 || to < 0 || to >= items.length) return order
  items.splice(to, 0, ...items.splice(from, 1))
  return { ...order, [menu]: items }
}

/** What was saved, without items or menus this version does not have. */
export function normalizeMenuOrder(raw: unknown): MenuOrder {
  const saved = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>
  const order: MenuOrder = {}
  for (const menu of MENU_NAMES) {
    const items = saved[menu]
    if (Array.isArray(items)) order[menu] = [...new Set(items)].filter((key): key is MenuKey => (MENUS[menu].items as unknown[]).includes(key))
  }
  return order
}
