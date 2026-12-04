import { describe, expect, it } from 'vitest'
import {
  fitMenu, listActionItems, listMenu, MENU_LIMIT, MENU_SETTLE, MENU_SNOOZE, MENU_STOP, MENU_UNDO_SETTLE,
  threadActionItems, undoItem,
} from './menus'

const ids = (menu: Array<[number, string]>) => menu.map(([id]) => id)

describe('thread action menu', () => {
  it('always offers Settle, and Stop only while a turn is running', () => {
    expect(threadActionItems(false)).toEqual([[MENU_SETTLE, 'Settle']])
    expect(ids(threadActionItems(true))).toEqual([MENU_SETTLE, MENU_STOP])
  })

  it('fills the room left over with quick replies', () => {
    const quick = [1, 2, 3, 4, 5].map(i => [40 + i, `Reply ${i}`] as [number, string])
    expect(fitMenu([], quick)).toHaveLength(5)
    expect(fitMenu([[MENU_SETTLE, 'Settle']], quick)).toHaveLength(6)
    const seven = [...Array(7)].map((_, i) => [100 + i, `x${i}`] as [number, string])
    const menu = fitMenu([...seven, ...threadActionItems(true)], quick)
    expect(menu).toHaveLength(MENU_LIMIT)
    expect(ids(menu)).toContain(MENU_SETTLE)
    expect(ids(menu)).toContain(MENU_STOP)
    expect(ids(menu)).toContain(41)
    expect(ids(menu)).not.toContain(42)
  })

  it('puts Settle and Stop after voice and alert items, before quick replies', () => {
    const menu = fitMenu(
      [[3, 'Record hands-free'], [14, 'Open alert'], ...threadActionItems(true)],
      [[40, 'Continue'], [41, 'Ship it']],
    )
    expect(menu.map(([, name]) => name)).toEqual(['Record hands-free', 'Open alert', 'Settle', 'Stop', 'Continue', 'Ship it'])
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
    const tail: Array<[number, string]> = [[2, 'Jump to top'], [7, 'New page by voice']]
    const menu = listMenu([[14, 'Open alert']], [undoItem()], listActionItems(), pages, tail)
    expect(menu).toHaveLength(MENU_LIMIT)
    expect(menu.map(([, name]) => name).slice(0, 5)).toEqual([
      'Open alert', 'Undo settle', 'Settle', 'Snooze until tomorrow', 'Page 0',
    ])
    expect(menu.map(([, name]) => name)).not.toContain('New page by voice')
  })

  it('offers no thread actions when nothing is highlighted', () => {
    const menu = listMenu([], [], [], [[20, 'Pinned']], [[2, 'Jump to top']])
    expect(ids(menu)).toEqual([20, 2])
  })
})
