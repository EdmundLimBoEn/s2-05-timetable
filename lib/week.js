// https://www.moe.gov.sg/news/press-releases/20260714-school-terms-and-holidays-for-2027
export const TERM_START = { date: '2027-01-04', week: 'odd' }

export const TERMS_2027 = [
  { term: 1, start: TERM_START.date, end: '2027-03-12' },
  { term: 2, start: '2027-03-22', end: '2027-05-28' },
  { term: 3, start: '2027-06-28', end: '2027-09-03' },
  { term: 4, start: '2027-09-13', end: '2027-11-19' },
]

export const SCHOOL_HOLIDAYS_2027 = [
  { label: 'TERM BREAK', start: '2027-03-13', end: '2027-03-21' },
  { label: 'MID-YR HOLS', start: '2027-05-29', end: '2027-06-27' },
  { label: 'SEPT BREAK', start: '2027-09-04', end: '2027-09-12' },
  { label: 'YEAR-END HOLS', start: '2027-11-20', end: '2027-12-31' },
]

const closures = [
  ['New Year’s Day', '01-01'],
  ['Chinese New Year', '02-06', '02-09'],
  ['Hari Raya Puasa', '03-10'],
  ['Good Friday', '03-26'],
  ['Labour Day', '05-01'],
  ['Labour Day (in lieu)', '05-03'],
  ['Hari Raya Haji', '05-17'],
  ['Vesak Day', '05-20'],
  ['Youth Day', '07-04', '07-05'],
  ['National Day', '08-09'],
  ['Day after National Day', '08-10'],
  ['Teachers’ Day', '09-03'],
  ['Deepavali', '10-28'],
  ['Christmas Day', '12-25'],
  ['Christmas (in lieu)', '12-27'],
].map(([label, start, end = start]) => ({ label, start: '2027-' + start, end: '2027-' + end }))

export function localDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function localStartOfDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getTime()
}

export function isHoliday(date) {
  const d = localDateStr(date)
  return [...closures, ...SCHOOL_HOLIDAYS_2027].find(h => d >= h.start && d <= h.end) || null
}

// Use calendar days so the Sunday rollover also works in browsers with DST.
function weekIndex(date, start) {
  const days = (Date.parse(date) - Date.parse(start)) / 86_400_000
  return Math.floor((days + 1) / 7)
}

export function calcTermWeek(now = Date.now(), terms = TERMS_2027) {
  const date = localDateStr(new Date(now))
  for (const { term, start, end } of terms) {
    const week = weekIndex(date, start) + 1
    if (week >= 1 && week <= (end ? weekIndex(end, start) + 1 : 10)) return { term, week }
  }
  return null
}

export function calcWeek(now = Date.now(), termStart = TERM_START) {
  const term = termStart === TERM_START && calcTermWeek(now)
  const index = term ? term.week - 1 : weekIndex(localDateStr(new Date(now)), termStart.date)
  return (index % 2 === 0) === (termStart.week === 'odd') ? 'odd' : 'even'
}

export function weekForDate(d, termStart = TERM_START) {
  return calcWeek(d.getTime(), termStart)
}

export function dateForRow(wk, di, today = new Date()) {
  const monday = new Date(today)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() + 1 - monday.getDay())
  if (weekForDate(monday) !== wk) monday.setDate(monday.getDate() + 7)
  monday.setDate(monday.getDate() + di)
  return monday
}
