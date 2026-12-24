import { describe, expect, it } from 'vitest'
import { projectFromWords } from './voiceIntent'

describe('projectFromWords', () => {
  const projects = [{ id: '1', title: 'web-app' }, { id: '2', title: 'Shop admin' }, { id: '3', title: 'shop' }, { id: '4', title: 'Photo Garden' }]

  it.each([
    ['In Web app, add dark mode.', '1', 'add dark mode.'],
    ['New task in web-app: add dark mode', '1', 'add dark mode'],
    ['For the Webapp project, fix the icon', '1', 'fix the icon'],
    ['In Shop admin, pin threads from the menu', '2', 'pin threads from the menu'],
    ['In Shop, update the README', '3', 'update the README'],
    ['On photo garden add a new album', '4', 'add a new album'],
  ])('%s', (said, id, rest) => {
    expect(projectFromWords(said, projects)).toEqual({ project: projects.find(p => p.id === id), rest })
  })

  it('leaves the words alone when no project is named first', () => {
    expect(projectFromWords('Add dark mode in web app', projects)).toBeNull()
    expect(projectFromWords('In the kitchen, make tea', projects)).toBeNull()
    expect(projectFromWords('In web app', projects)).toBeNull() // nothing left to ask
  })
})
