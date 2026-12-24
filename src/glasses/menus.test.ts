import { describe, expect, it } from 'vitest'
import {
  fitMenu, lastPickFirst, listActionItems, listMenu, MENU_LIMIT, MENU_SETTLE, MENU_SNOOZE, MENU_STOP, MENU_UNDO_SETTLE,
  settleItem, stopItem, undoItem,
} from './menus'

const ids = (menu: Array<[number, string]>) => menu.map(([id]) => id)

describe('thread action menu', () => {
  const quick = [1, 2, 3, 4, 5].map(i => [40 + i, `Reply ${i}`] as [number, string])

  it('puts Stop first, then quick replies, then Settle and Pin', () => {
    const menu = fitMenu([[3, 'Record hands-free'], stopItem()], quick.slice(0, 2), [settleItem(), [19, 'Pin thread']])
    expect(menu.map(([, name]) => name)).toEqual(['Record hands-free', 'Stop', 'Reply 1', 'Reply 2', 'Settle', 'Pin thread'])
  })

  it('past ten items drops only quick replies', () => {
    const menu = fitMenu([[3, 'Record hands-free'], [14, 'Open alert'], undoItem(), stopItem()], quick, [settleItem(), [19, 'Pin thread']])
    expect(menu).toHaveLength(MENU_LIMIT)
    expect(ids(menu)).toEqual([3, 14, MENU_UNDO_SETTLE, MENU_STOP, 41, 42, 43, 44, MENU_SETTLE, 19])
  })

  it('offers Undo settle as one item', () => {
    expect(undoItem()).toEqual([MENU_UNDO_SETTLE, 'Undo settle'])
  })
})

describe('list menu', () => {
  it('gives the highlighted thread Settle and Snooze until tomorrow', () => {
    expect(listActionItems().map(([, name]) => name)).toEqual(['Settle', 'Snooze until tomorrow'])
    expect(ids(listActionItems())).toEqual([MENU_SETTLE, MENU_SNOOZE])
  })

  it('keeps the thread actions before the page items, dropping the trailing ones first', () => {
    const pages = [...Array(6)].map((_, i) => [20 + i, `Page ${i}`] as [number, string])
    const tail: Array<[number, string]> = [[7, 'New page by voice']]
    const menu = listMenu([[14, 'Open alert']], [undoItem()], listActionItems(), pages, tail)
    expect(menu).toHaveLength(MENU_LIMIT)
    expect(menu.map(([, name]) => name).slice(0, 5)).toEqual([
      'Open alert', 'Undo settle', 'Settle', 'Snooze until tomorrow', 'Page 0',
    ])
    expect(menu.map(([, name]) => name)).not.toContain('New page by voice')
  })

  it('offers no thread actions when nothing is highlighted', () => {
    const menu = listMenu([], [], [], [[20, 'Pinned']], [[7, 'New page by voice']])
    expect(ids(menu)).toEqual([20, 7])
  })
})

describe('the last pick', () => {
  const menu: Array<[number, string]> = [[14, 'Open alert'], [3, 'Record hands-free'], [19, 'Pin thread']]
  const urgent = new Set([14])

  it('comes first, under what is urgent', () => {
    expect(lastPickFirst(menu, [19, 'Pin thread'], urgent).map(([id]) => id)).toEqual([14, 19, 3])
    expect(lastPickFirst(menu.slice(1), [19, 'Pin thread'], urgent).map(([id]) => id)).toEqual([19, 3])
  })

  it('changes nothing without one, when it is not offered, or when the item now does something else', () => {
    expect(lastPickFirst(menu, undefined, urgent)).toEqual(menu)
    expect(lastPickFirst(menu, [6, 'Refresh'], urgent)).toEqual(menu)
    expect(lastPickFirst(menu, [19, 'Unpin thread'], urgent)).toEqual(menu)
  })
})
