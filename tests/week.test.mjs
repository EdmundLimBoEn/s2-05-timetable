import { test } from 'node:test'
import assert from 'node:assert/strict'
import { TERMS_2027, calcWeek, weekForDate, calcTermWeek, dateForRow, isHoliday, localDateStr } from '../lib/week.js'

for (const { term, start, end } of TERMS_2027) {
  test(`T${term} resets to odd and alternates through Week 10`, () => {
    const date = new Date(start + 'T00:00')
    for (let week = 1; week <= 10; week++) {
      const parity = week % 2 ? 'odd' : 'even'
      assert.equal(weekForDate(date), parity)
      assert.deepEqual(calcTermWeek(date), { term, week })
      date.setDate(date.getDate() + 7)
    }
    assert.equal(calcWeek(new Date(end + 'T12:00')), 'even')
    assert.equal(calcTermWeek(date), null)
  })
}

test('Saturday stays in Week 1, Sunday previews Monday of Week 2', () => {
  const saturday = new Date(2027, 0, 9, 23, 59, 59)
  const sunday = new Date(2027, 0, 10)
  assert.equal(calcWeek(saturday), 'odd')
  assert.equal(calcWeek(sunday), 'even')
  assert.deepEqual(calcTermWeek(sunday), { term: 1, week: 2 })
  assert.equal(localDateStr(dateForRow('odd', 0, saturday)), '2027-01-04')
  assert.equal(localDateStr(dateForRow('even', 0, sunday)), '2027-01-11')
  assert.equal(localDateStr(dateForRow('even', 4, sunday)), '2027-01-15')
  assert.equal(localDateStr(dateForRow('odd', 0, sunday)), '2027-01-18')
  assert.equal(calcWeek(new Date(2027, 0, 3)), 'odd')
})

test('secondary school closures, including days in lieu, exclude primary-only Children’s Day', () => {
  for (const day of ['01-01','02-08','02-09','03-10','03-13','03-21','03-26','05-03','05-17',
    '05-20','06-10','07-05','08-09','08-10','09-03','09-12','10-28','11-20','12-27']) {
    assert.ok(isHoliday(new Date(`2027-${day}T12:00`)), day)
  }
  for (const day of ['01-04','02-10','03-22','06-28','09-13','10-08','11-19']) {
    assert.equal(isHoliday(new Date(`2027-${day}T12:00`)), null, day)
  }
})
