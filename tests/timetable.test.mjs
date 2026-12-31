import { test } from 'node:test'
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { SEED } from '../api/_lib/seed.js'
import { validateData } from '../api/_lib/validate.js'

test('browser fallback matches the calendar and import payload', () => {
  execFileSync(process.execPath, ['scripts/sync-fallback.js', '--check'])
})

test('S3-03 has ten complete days and both Tuesdays finish at 17:00', () => {
  assert.deepEqual(validateData(SEED), [])
  assert.equal(SEED.extendedHours, true)
  const { odd, even } = SEED.timetable
  for (const week of [odd, even]) {
    assert.equal(week.length, 5)
    for (const day of week) assert.equal(day.reduce((n, b) => n + b.span, 0), 30)
    assert.equal(week[1][0].label, 'Morning Assem')
    assert.equal(week[1].at(-1).style, 'empty')
    assert.equal(week[1].at(-1).span, 2)
    assert.equal(week[4].at(-2).label, 'HCL')
    assert.equal(week[4].at(-2).topOnly, true)
  }
  assert.deepEqual(odd[3].map(b => b.span), [4, 15, 11])
  assert.equal(even[3].at(-2).label, 'iPT PHY')
  assert.equal(even[4][3].label, 'ELEC / DESIGN')
  assert.deepEqual(SEED.overrides.find(o => o.date === '2027-01-07').blocks, even[3])
})

test('weekly days and custom overrides reject invalid spans', () => {
  const data = structuredClone(SEED)
  data.timetable.odd[0][0].span--
  data.overrides[0].blocks[0].span = 30.5
  const errors = validateData(data)
  assert.ok(errors.some(e => e.includes('timetable.odd[0]') && e.includes('07:40–17:40')))
  assert.ok(errors.some(e => e.includes('overrides[0]') && e.includes('integer')))
})
