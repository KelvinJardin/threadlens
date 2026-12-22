import { expect, it } from 'vitest'
import { changedCoverage } from './coverage-diff.mjs'

const report = 'SF:src/example.tsx\nDA:1,0\nDA:2,1\nDA:3,1\nDA:5,1\nDA:6,2\nDA:9,0\nend_of_record'
const check = patch => changedCoverage(report, ['src/example.tsx', 'src/a.test.ts', 'src/a.d.ts'], () => patch)

it('accepts exactly 80% across multiple hunks, skipping uninstrumented lines', () => {
  expect(check('@@ -1,0 +2,5 @@\n@@ -8 +9 @@')).toEqual({
    total: 5, covered: 4, missed: ['src/example.tsx:9'], pass: true,
  })
})

it('fails below 80% even when existing lines have coverage', () => {
  expect(check('@@ -1 +1,3 @@').pass).toBe(false)
})

it('allows deletions and changes without executable lines', () => {
  expect(check('@@ -1,2 +1,0 @@\n@@ -5 +4 @@')).toMatchObject({ total: 0, pass: true })
})

it('rejects missing reports and missing source files', () => {
  expect(() => changedCoverage('', [], () => '')).toThrow('Missing LCOV')
  expect(() => changedCoverage(report, ['src/new.ts'], () => '')).toThrow('src/new.ts')
})
