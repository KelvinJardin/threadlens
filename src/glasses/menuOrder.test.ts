import { describe, expect, it } from 'vitest'
import { MENU_NAMES, menuItemLabel, menuItems, moveItem, normalizeMenuOrder } from './menuOrder'

describe('menu order', () => {
  it('names every item of every menu, each once', () => {
    for (const menu of MENU_NAMES) {
      const labels = menuItems(menu, {}).map(menuItemLabel)
      expect(labels.every(Boolean)).toBe(true)
      expect(new Set(labels).size).toBe(labels.length)
    }
  })

  it('moves an item, in that menu only, and not past the ends', () => {
    const order = moveItem('thread', {}, 'settle', -1)
    expect(order).toEqual({ thread: ['record', 'stop', 'openWaiting', 'readLatest', 'readHere', 'autoRead', 'suggestion', 'settle', 'quick', 'pin'] })
    expect(moveItem('thread', order, 'settle', 1).thread).toEqual(menuItems('thread', {}))
    expect(moveItem('thread', order, 'record', -1)).toBe(order)
    expect(moveItem('thread', order, 'pin', 1)).toBe(order)
  })

  it('puts an item that is new to the app after the one it normally follows', () => {
    expect(menuItems('thread', { thread: ['pin', 'quick', 'stop', 'settle'] })).toEqual(['record', 'pin', 'quick', 'stop', 'openWaiting', 'readLatest', 'readHere', 'autoRead', 'suggestion', 'settle'])
  })

  it('keeps only what it knows from storage', () => {
    expect(normalizeMenuOrder({ thread: ['pin', 'pin', 'gone', 3, 'record'], other: ['pin'], list: 'x' })).toEqual({ thread: ['pin', 'record'] })
    expect(normalizeMenuOrder(null)).toEqual({})
  })
})
