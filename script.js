// S3-03 · Term 1 2027

// ── Constants ──────────────────────────────────────────────────

// Regenerate with node scripts/sync-fallback.js after editing the calendar or seed.
// BEGIN generated fallback
// https://www.moe.gov.sg/news/press-releases/20260714-school-terms-and-holidays-for-2027
const TERM_START = { date: '2027-01-04', week: 'odd' }

const TERMS_2027 = [
  { term: 1, start: TERM_START.date, end: '2027-03-12' },
  { term: 2, start: '2027-03-22', end: '2027-05-28' },
  { term: 3, start: '2027-06-28', end: '2027-09-03' },
  { term: 4, start: '2027-09-13', end: '2027-11-19' },
]

const SCHOOL_HOLIDAYS_2027 = [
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

function localDateStr(date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function localStartOfDay(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).getTime()
}

function isHoliday(date) {
  const d = localDateStr(date)
  return [...closures, ...SCHOOL_HOLIDAYS_2027].find(h => d >= h.start && d <= h.end) || null
}

// Use calendar days so the Sunday rollover also works in browsers with DST.
function weekIndex(date, start) {
  const days = (Date.parse(date) - Date.parse(start)) / 86_400_000
  return Math.floor((days + 1) / 7)
}

function calcTermWeek(now = Date.now(), terms = TERMS_2027) {
  const date = localDateStr(new Date(now))
  for (const { term, start, end } of terms) {
    const week = weekIndex(date, start) + 1
    if (week >= 1 && week <= (end ? weekIndex(end, start) + 1 : 10)) return { term, week }
  }
  return null
}

function calcWeek(now = Date.now(), termStart = TERM_START) {
  const term = termStart === TERM_START && calcTermWeek(now)
  const index = term ? term.week - 1 : weekIndex(localDateStr(new Date(now)), termStart.date)
  return (index % 2 === 0) === (termStart.week === 'odd') ? 'odd' : 'even'
}

function weekForDate(d, termStart = TERM_START) {
  return calcWeek(d.getTime(), termStart)
}

function dateForRow(wk, di, today = new Date()) {
  const monday = new Date(today)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() + 1 - monday.getDay())
  if (weekForDate(monday) !== wk) monday.setDate(monday.getDate() + 7)
  monday.setDate(monday.getDate() + di)
  return monday
}

const FALLBACK = {
  "timetable": {
    "odd": [
      [
        {"label": "—", "span": 3, "style": "empty"},
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "INT MATH", "span": 4, "style": "math", "teacher": "Ivan Tan"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "HCL / CL", "span": 3, "style": "hclcl", "teacher": "HCL — Yap YY · CL — Liew SQ / Shi Xu / Ang ML"},
        {"label": "COMP / DESIGN", "span": 3, "style": "compdesign", "teacher": "COMP — Robin Pang · DESIGN — Lisa Ieo"},
        {"label": "CCE / Assembly", "span": 3, "style": "cce", "teacher": "Ivan Tan"},
        {"label": "—", "span": 8, "style": "empty"}
      ],
      [
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "INT MATH", "span": 4, "style": "math", "teacher": "Ivan Tan"},
        {"label": "S&W", "span": 3, "style": "sw", "teacher": "Alvin Tan @ SynField"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "CH(GE) / CH(HE)", "span": 2, "style": "combined", "teacher": "CH(GE) — Yamin / Genevieve Zhang · CH(HE) — Leon Choo"},
        {"label": "SS", "span": 3, "style": "ss", "teacher": "Nurus"},
        {"label": "EL", "span": 2, "style": "el", "teacher": "Caleb Chandra Pillay"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "HCL / CL", "span": 3, "style": "hclcl", "teacher": "HCL — Yap YY · CL — Liew SQ / Shi Xu / Ang ML"},
        {"label": "COMP / DESIGN", "span": 3, "style": "compdesign", "teacher": "COMP — Jovita Tang · DESIGN — Lisa Ieo"},
        {"label": "—", "span": 2, "style": "empty"}
      ],
      [
        {"label": "FT time", "span": 1, "style": "ft"},
        {"label": "ELEC / ENV CHEM", "span": 3, "style": "elecenv", "teacher": "ELEC — Karen Teo @ RAE Lab · ENV CHEM — Merlene Paik"},
        {"label": "INT MATH", "span": 3, "style": "math", "teacher": "Ivan Tan"},
        {"label": "S&W", "span": 3, "style": "sw", "teacher": "Alvin Tan @ SynField"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "EL", "span": 4, "style": "el", "teacher": "Caleb Chandra Pillay"},
        {"label": "CCE / Assembly", "span": 3, "style": "cce", "teacher": "Ivan Tan"},
        {"label": "—", "span": 11, "style": "empty"}
      ],
      [
        {"label": "—", "span": 4, "style": "empty"},
        {"label": "HBL", "span": 15, "style": "hbl"},
        {"label": "—", "span": 11, "style": "empty"}
      ],
      [
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "ELEC / ENV CHEM", "span": 6, "style": "elecenv", "teacher": "ELEC — Karen Teo · ENV CHEM — Merlene Paik"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "INT MATH", "span": 3, "style": "math", "teacher": "Ivan Tan"},
        {"label": "HCL", "span": 2, "style": "hcl", "teacher": "Yap YY", "topOnly": true},
        {"label": "—", "span": 13, "style": "empty"}
      ]
    ],
    "even": [
      [
        {"label": "—", "span": 3, "style": "empty"},
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "COMP / DESIGN", "span": 3, "style": "compdesign", "teacher": "COMP — Jovita Tang · DESIGN — Lisa Ieo"},
        {"label": "HCL / CL", "span": 4, "style": "hclcl", "teacher": "HCL — Yap YY · CL — Liew SQ / Shi Xu / Ang ML"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "INT MATH", "span": 3, "style": "math", "teacher": "Ivan Tan"},
        {"label": "CCE / Assembly", "span": 3, "style": "cce", "teacher": "Ivan Tan"},
        {"label": "—", "span": 8, "style": "empty"}
      ],
      [
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "HCL / CL", "span": 3, "style": "hclcl", "teacher": "HCL — Yap YY · CL — Liew SQ / Shi Xu / Ang ML"},
        {"label": "INT MATH", "span": 4, "style": "math", "teacher": "Ivan Tan"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "CH(GE) / CH(HE)", "span": 2, "style": "combined", "teacher": "CH(GE) — Yamin / Genevieve Zhang · CH(HE) — Leon Choo"},
        {"label": "SS", "span": 2, "style": "ss", "teacher": "Nurus"},
        {"label": "EL", "span": 3, "style": "el", "teacher": "Caleb Chandra Pillay"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "COMP / DESIGN", "span": 3, "style": "compdesign", "teacher": "COMP — Jovita Tang · DESIGN — Lisa Ieo"},
        {"label": "S&W", "span": 3, "style": "sw", "teacher": "Alvin Tan @ SynField"},
        {"label": "—", "span": 2, "style": "empty"}
      ],
      [
        {"label": "Wellness/FT Time", "span": 3, "style": "wellness", "teacher": "Ivan Tan"},
        {"label": "SS", "span": 2, "style": "ss", "teacher": "Nurus"},
        {"label": "INT MATH", "span": 4, "style": "math", "teacher": "Ivan Tan"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "HCL / CL", "span": 2, "style": "hclcl", "teacher": "HCL — Yap YY · CL — Liew SQ / Shi Xu / Ang ML"},
        {"label": "EL", "span": 3, "style": "el", "teacher": "Caleb Chandra Pillay"},
        {"label": "CCE / Assembly", "span": 3, "style": "cce", "teacher": "Ivan Tan"},
        {"label": "—", "span": 11, "style": "empty"}
      ],
      [
        {"label": "—", "span": 3, "style": "empty"},
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "COMP / DESIGN", "span": 3, "style": "compdesign", "teacher": "COMP — Robin Pang · DESIGN — Lisa Ieo"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "ELEC / ENV CHEM", "span": 6, "style": "elecenv", "teacher": "ELEC — Karen Teo · ENV CHEM — Merlene Paik"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "EL", "span": 3, "style": "el", "teacher": "Caleb Chandra Pillay"},
        {"label": "INT MATH", "span": 3, "style": "math", "teacher": "Ivan Tan"},
        {"label": "iPT PHY", "span": 1, "style": "iptphy", "topOnly": true},
        {"label": "—", "span": 3, "style": "empty"}
      ],
      [
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "CH(GE) / CH(HE)", "span": 3, "style": "combined", "teacher": "CH(GE) — Yamin / Genevieve Zhang · CH(HE) — Leon Choo"},
        {"label": "S&W", "span": 3, "style": "sw", "teacher": "Alvin Tan @ SynField"},
        {"label": "ELEC / DESIGN", "span": 3, "style": "elecdesign", "teacher": "ELEC — Karen Teo @ RAE Lab · DESIGN — Lisa Ieo"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "INT MATH", "span": 3, "style": "math", "teacher": "Ivan Tan"},
        {"label": "HCL", "span": 2, "style": "hcl", "teacher": "Yap YY", "topOnly": true},
        {"label": "—", "span": 13, "style": "empty"}
      ]
    ]
  },
  "exams": [],
  "announcements": [
    {"id": "s303-2027-t1-week1", "category": "general", "title": "Back to School · 4–5 January", "body": "Monday 4 January and Tuesday 5 January follow the Back to School programme. Report at 08:40 at ISH on Monday. Thursday 7 January follows the Even Thursday timetable. HBL starts on odd Thursdays in Week 3."},
    {"id": "s303-2027-t1-notes", "category": "general", "title": "Tuesday snack break and Even Friday self-study", "body": "S3 snack break is on Tuesdays from 13:00 to 13:20. Follow your form teacher’s advice if food is unsuitable during the lesson.\nEven Friday, 10:00–11:00 (ELEC / DESIGN)\nStudents taking Computing report to InfoHub for self-study."}
  ],
  "overrides": [
    {
      "date": "2027-01-04",
      "type": "custom",
      "label": "Back to School programme · Report at 08:40 at ISH",
      "blocks": [
        {"label": "—", "style": "empty", "span": 30}
      ]
    },
    {
      "date": "2027-01-05",
      "type": "custom",
      "label": "Back to School programme",
      "blocks": [
        {"label": "—", "style": "empty", "span": 30}
      ]
    },
    {
      "date": "2027-01-07",
      "type": "custom",
      "label": "Even Thursday timetable",
      "blocks": [
        {"label": "—", "span": 3, "style": "empty"},
        {"label": "Morning Assem", "span": 1, "style": "assembly"},
        {"label": "COMP / DESIGN", "span": 3, "style": "compdesign", "teacher": "COMP — Robin Pang · DESIGN — Lisa Ieo"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "PHY / BIO", "span": 3, "style": "phybio", "teacher": "PHY — Lim MY / Mao Chamnap / Thomas Wan / Tan HT · BIO — Leong WF"},
        {"label": "ELEC / ENV CHEM", "span": 6, "style": "elecenv", "teacher": "ELEC — Karen Teo · ENV CHEM — Merlene Paik"},
        {"label": "BREAK", "span": 2, "style": "brk"},
        {"label": "EL", "span": 3, "style": "el", "teacher": "Caleb Chandra Pillay"},
        {"label": "INT MATH", "span": 3, "style": "math", "teacher": "Ivan Tan"},
        {"label": "iPT PHY", "span": 1, "style": "iptphy", "topOnly": true},
        {"label": "—", "span": 3, "style": "empty"}
      ]
    }
  ],
  "extendedHours": true,
  "customSubjects": [
    {"key": "assembly", "label": "Morning Assem", "abbrev": "Assem", "color": "#b0bec5", "bgOpacity": 0.11, "textColor": "#b0bec5"},
    {"key": "ft", "label": "FT time", "abbrev": "FT", "color": "#f48fb1", "bgOpacity": 0.11, "textColor": "#f48fb1"},
    {"key": "wellness", "label": "Wellness/FT Time", "abbrev": "FT", "color": "#f48fb1", "bgOpacity": 0.11, "textColor": "#f48fb1"},
    {"key": "phybio", "label": "PHY / BIO", "abbrev": "PHY/BIO", "color": "#81c784", "bgOpacity": 0.11, "textColor": "#81c784"},
    {"key": "hclcl", "label": "HCL / CL", "abbrev": "HCL/CL", "color": "#fff176", "bgOpacity": 0.11, "textColor": "#fff176"},
    {"key": "compdesign", "label": "COMP / DESIGN", "abbrev": "COMP/DES", "color": "#80deea", "bgOpacity": 0.11, "textColor": "#80deea"},
    {"key": "combined", "label": "CH(GE) / CH(HE)", "abbrev": "GE/HE", "color": "#ce93d8", "bgOpacity": 0.11, "textColor": "#ce93d8"},
    {"key": "elecenv", "label": "ELEC / ENV CHEM", "abbrev": "ELEC/ENV", "color": "#ff8fab", "bgOpacity": 0.11, "textColor": "#ff8fab"},
    {"key": "elecdesign", "label": "ELEC / DESIGN", "abbrev": "ELEC/DES", "color": "#ff8fab", "bgOpacity": 0.11, "textColor": "#ff8fab"},
    {"key": "ss", "label": "SS", "abbrev": "SS", "color": "#ce93d8", "bgOpacity": 0.11, "textColor": "#ce93d8"},
    {"key": "hcl", "label": "HCL", "abbrev": "HCL", "color": "#fff176", "bgOpacity": 0.11, "textColor": "#fff176"},
    {"key": "iptphy", "label": "iPT PHY", "abbrev": "iPT PHY", "color": "#81c784", "bgOpacity": 0.11, "textColor": "#81c784"}
  ]
}
// END generated fallback

const START_MIN = 7 * 60 + 40
let N_COLS, ALL_MINS, END_MIN
function setExtendedHours(extended) {
  N_COLS = extended ? 30 : 22
  ALL_MINS = Array.from({ length: N_COLS }, (_, i) => START_MIN + i * 20)
  END_MIN = START_MIN + N_COLS * 20
}
setExtendedHours(FALLBACK.extendedHours)

const POLL_MS = 30_000
const TICK_MS = 60_000

const DAY_LABELS = ['Mon','Tue','Wed','Thu','Fri']

const BUILTIN_ABBREV = Object.freeze({
  el:      'EL',
  math:    'MATH',
  sci:     'SCI',
  hum:     'HUM',
  mt:      'CL',
  sw:      'S&W',
  cce:     'CCE',
  hsl:     'HSL',
  hbl:     'HBL',
  cm:      'CM',
  admt:    'ADMT',
  ict:     'ICT',
  brk:     'BREAK',
  empty:   '',
  holiday: 'HOL'
})

// Rebuilt from BUILTIN_ABBREV + CUSTOM_SUBJECTS on every data refresh
let ABBREV = { ...BUILTIN_ABBREV }

let CUSTOM_SUBJECTS = []

function installCustomStyles(customs) {
  CUSTOM_SUBJECTS = Array.isArray(customs) ? customs : []
  // Rebuild ABBREV from frozen baseline so deleted customs don't linger
  ABBREV = { ...BUILTIN_ABBREV }
  for (const s of CUSTOM_SUBJECTS) ABBREV[s.key] = s.abbrev

  let css = ''
  for (const s of CUSTOM_SUBJECTS) {
    const r = parseInt(s.color.slice(1, 3), 16)
    const g = parseInt(s.color.slice(3, 5), 16)
    const b = parseInt(s.color.slice(5, 7), 16)
    const [tr, tg, tb] = s.textColor
      ? [parseInt(s.textColor.slice(1,3),16), parseInt(s.textColor.slice(3,5),16), parseInt(s.textColor.slice(5,7),16)]
      : [255, 255, 255]
    css += `:root{--c-${s.key}:${s.color}}`
    css += `.cell.${s.key}{border-left-color:${s.color};background:rgba(${r},${g},${b},${s.bgOpacity ?? 0.18})}`
    css += `.cell.${s.key} .subj{color:rgb(${tr},${tg},${tb})}`
  }

  let styleEl = document.getElementById('custom-subjects')
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = 'custom-subjects'
    document.head.appendChild(styleEl)
  }
  styleEl.textContent = css
}

function holidayForDate(date) {
  const override = OVERRIDES.find(o => o.date === localDateStr(date))
  if (!override) return isHoliday(date)
  return override.type === 'holiday' ? { label: override.label, end: override.date } : null
}

function getNextSchoolDay(from = new Date()) {
  const d = new Date(from)
  while (localDateStr(d) < TERMS_2027.at(-1).end) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() >= 1 && d.getDay() <= 5 && calcTermWeek(d) && !holidayForDate(d)) return d
  }
  return null
}

function calcDaysToBreak() {
  const today = localDateStr(new Date())
  const next  = SCHOOL_HOLIDAYS_2027
    .filter(h => h.start > today)
    .sort((a, b) => a.start.localeCompare(b.start))[0]
  if (!next) return null
  const days = Math.ceil((localStartOfDay(next.start) - Date.now()) / 86_400_000)
  return { label: next.label, days }
}

// CSS variable keys → default hex colours
const THEME_VARS = {
  bg:       '#080808',
  red:      '#ff3b3b',
  teal:     '#ff80c8',
  'c-el':   '#4fc3f7',
  'c-math': '#ff8a65',
  'c-sci':  '#81c784',
  'c-hum':  '#ce93d8',
  'c-mt':   '#fff176',
  'c-sw':   '#ef5350',
  'c-cce':  '#b0bec5',
  'c-hsl':  '#80cbc4',
  'c-hbl':  '#ffb74d',
  'c-cm':   '#f48fb1',
  'c-admt': '#ff8fab',
  'c-ict':  '#80deea',
}

const THEME_LABELS = {
  bg:       'BACKGROUND',
  red:      'ACCENT',
  teal:     'INTERACT',
  'c-el':   'ENGLISH',
  'c-math': 'MATH',
  'c-sci':  'SCIENCE',
  'c-hum':  'HUMANITIES',
  'c-mt':   'CHINESE',
  'c-sw':   'S&W',
  'c-cce':  'CCE',
  'c-hsl':  'HSL',
  'c-hbl':  'HBL',
  'c-cm':   'CM',
  'c-admt': 'ADMT',
  'c-ict':  'ICT',
}

let TIMETABLE = FALLBACK.timetable
installCustomStyles(FALLBACK.customSubjects)

// ── State ──────────────────────────────────────────────────────
let week         = 'odd'
let currentTheme = {}
let demoMode     = false
let demoDay      = 3    // Wednesday
let demoMins     = 705  // 11:45
let compact      = localStorage.getItem('compact') === '1'

// Bar visibility prefs
let barPrefs = Object.assign(
  { now: true, next: true, upcoming: true, exam: true, bring: true, toast: true },
  JSON.parse(localStorage.getItem('bar-prefs') || '{}')
)
function saveBarPrefs() { localStorage.setItem('bar-prefs', JSON.stringify(barPrefs)) }

let compactBars = localStorage.getItem('compact-bars') === '1'

function parseNote(raw) {
  if (!raw) return null
  try { const o = JSON.parse(raw); if (o && typeof o === 'object') return o } catch {}
  return { text: raw }
}
function noteClasses(key) {
  const n = parseNote(localStorage.getItem(key))
  if (!n) return ''
  let c = ' has-note'
  if (n.done) c += ' note-done'
  if (n.due && !n.done && n.due <= new Date().toISOString().slice(0, 10)) c += ' note-due'
  return c
}

let classNotifEnabled  = false
let classNotifTimeouts = []
let eveNotifEnabled    = false
let eveNotifMins       = 19 * 60 + 30
let eveNotifTimeout    = null

let absentDays            = new Set(JSON.parse(localStorage.getItem('absentDays') || '[]'))
let currentNoteKey        = null
let deferredInstallPrompt = null
let touchStartX = null, touchStartY = null, touchStartScrollLeft = null

let EXAMS = FALLBACK.exams

// Per-event notification preferences: { [eventId]: { amount: number, unit: 'minutes'|'hours'|'days' } }
// amount = 0 or absent → no reminder
function _migrateEventNotifPrefs(raw) {
  const out = {}
  for (const [id, v] of Object.entries(raw)) {
    if (!v || v === 'none') continue
    if (typeof v === 'object' && v.amount) { out[id] = v; continue }
    // legacy strings
    if (v === '30m') out[id] = { amount: 30, unit: 'minutes' }
    else if (v === '3d') out[id] = { amount: 3, unit: 'days' }
  }
  return out
}
let eventNotifPrefs = _migrateEventNotifPrefs(
  JSON.parse(localStorage.getItem('event-notif-prefs') || '{}')
)
let eventNotifTimeouts = []

// Calendar filter: which event types are shown in the events pane
let calFilter = JSON.parse(localStorage.getItem('cal-filter') || '{"exam":true,"event":true,"homework":true}')

// ── DOM refs ───────────────────────────────────────────────────
const wrap = document.getElementById('tableWrap')
const tl   = document.getElementById('tl')

const nowDate  = new Date()
const todayDow = nowDate.getDay()
const DAYS_SH  = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']

document.getElementById('todayPill').textContent =
  DAYS_SH[todayDow] + ' · ' +
  nowDate.toLocaleDateString('en-SG', { day: 'numeric', month: 'short', year: 'numeric' })

// ── Demo helpers ───────────────────────────────────────────────
function getEffectiveDow()  { return demoMode ? demoDay  : todayDow  }
function getEffectiveMins() { return demoMode ? demoMins : nowMins() }

// ── Theme helpers ──────────────────────────────────────────────
function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function applyTheme(overrides) {
  const full = { ...THEME_VARS, ...sanitizeTheme(overrides) }
  const subjects = ['el','math','sci','hum','mt','sw','cce','hsl','hbl','cm','admt','ict']

  const [tr, tg, tb] = hexToRgb(full.teal)
  let css = ':root{'
  for (const [k, v] of Object.entries(full)) css += `--${k}:${v};`
  css += `--teal-a:rgba(${tr},${tg},${tb},0.25);`
  css += `--teal-dim:rgba(${tr},${tg},${tb},0.55);`
  css += '}'

  for (const s of subjects) {
    const [r, g, b] = hexToRgb(full[`c-${s}`])
    css += `.cell.${s}{background:rgba(${r},${g},${b},0.11)}`
  }

  let styleEl = document.getElementById('theme-ovr')
  if (!styleEl) {
    styleEl = document.createElement('style')
    styleEl.id = 'theme-ovr'
    document.head.appendChild(styleEl)
  }
  styleEl.textContent = css
}

function encodeTheme(overrides) {
  const delta = {}
  for (const [k, v] of Object.entries(sanitizeTheme(overrides))) {
    if (v !== THEME_VARS[k]) delta[k] = v
  }
  if (!Object.keys(delta).length) return ''
  return btoa(JSON.stringify(delta)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

function sanitizeTheme(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return {}
  const safe = {}
  for (const key of Object.keys(THEME_VARS)) {
    if (Object.hasOwn(value, key) && typeof value[key] === 'string' && /^#[0-9a-f]{6}$/i.test(value[key])) {
      safe[key] = value[key]
    }
  }
  return safe
}

function decodeTheme(code) {
  if (typeof code !== 'string' || code.length > 4096) return {}
  try {
    const padded = code.padEnd(code.length + (4 - code.length % 4) % 4, '=')
    return sanitizeTheme(JSON.parse(atob(padded.replace(/-/g, '+').replace(/_/g, '/'))))
  } catch { return {} }
}

// ── Week auto-detection and date-specific schedules ─────────────
function scheduleFor(wk, di, date = dateForRow(wk, di)) {
  if (!demoMode) {
    const holiday = holidayForDate(date)
    if (holiday) return [{ label: holiday.label, span: 30, style: 'holiday' }]
    const custom = OVERRIDES.find(o => o.date === localDateStr(date))
    if (custom) {
      // An empty custom day carries a programme name but no confirmed lesson times.
      if (custom.blocks.every(b => b.style === 'empty')) {
        return [{ label: custom.label, span: 30, style: 'cm', untimed: true }]
      }
      return custom.blocks
    }
  }
  return TIMETABLE[wk][di]
}

function firstRealBlock(schedule) {
  let min = ALL_MINS[0]
  for (const b of schedule) {
    if (b.style !== 'empty' && b.style !== 'brk') return { block: b, startMin: min }
    min += b.span * 20
  }
  return null
}

// ── B1: Auto-scroll to current time ───────────────────────────
function scrollToNow() {
  const nm = getEffectiveMins()
  if (getEffectiveDow() < 1 || getEffectiveDow() > 5) return
  if (nm < ALL_MINS[0] || nm > END_MIN) return
  const cols = colPositions()
  if (!cols) return
  let xPos = null
  for (const c of cols) {
    if (nm >= c.s && nm < c.e) {
      xPos = c.l + (nm - c.s) / (c.e - c.s) * (c.r - c.l)
      break
    }
  }
  if (xPos === null && nm >= cols[cols.length - 1].s) xPos = cols[cols.length - 1].r
  if (xPos !== null) wrap.scrollTo({ left: Math.max(0, xPos - wrap.clientWidth / 2), behavior: 'smooth' })
}

// ── B2: Last real class end time ───────────────────────────────
function lastClassEndMin(day) {
  let min = ALL_MINS[0], lastEnd = null
  for (const b of day) {
    if (b.style !== 'empty' && b.style !== 'brk') lastEnd = min + b.span * 20
    min += b.span * 20
  }
  return lastEnd
}

// ── B8: Exam countdown ─────────────────────────────────────────
function checkExams() {
  const bar = document.getElementById('examBar')
  const txt = document.getElementById('examText')
  if (!bar || !txt) return
  const now = Date.now()
  const upcoming = EXAMS
    .map(e => ({ ...e, ms: new Date(e.date).getTime() }))
    .filter(e => e.ms >= now && e.ms - now <= 7 * 24 * 60 * 60 * 1000)
    .sort((a, b) => a.ms - b.ms)
  if (!upcoming.length) { bar.style.display = 'none'; return }
  const next = upcoming[0]
  const days = Math.max(0, Math.ceil((next.ms - now) / (24 * 60 * 60 * 1000)))
  const extra = upcoming.length > 1 ? ` + ${upcoming.length - 1} MORE` : ''
  txt.textContent = `${next.label} · ${days === 0 ? 'TODAY' : `IN ${days} ${days === 1 ? 'DAY' : 'DAYS'}`}${extra}`
  bar.style.display = barPrefs.exam ? 'flex' : 'none'
}

// ── B11: Bring-today bar ───────────────────────────────────────
function updateBringBar() {
  const bar  = document.getElementById('bringBar')
  const subj = document.getElementById('bringSubjects')
  if (!bar || !subj) return
  const dow = getEffectiveDow()
  if (dow < 1 || dow > 5) { bar.style.display = 'none'; return }
  const day = scheduleFor(week, dow - 1)
  if (!demoMode && !calcTermWeek()) { bar.style.display = 'none'; return }
  const uniq = [...new Set(day.filter(b => b.style !== 'empty' && b.style !== 'brk').map(b => b.label))]
  subj.textContent = uniq.join(' · ')
  bar.style.display = barPrefs.bring ? 'flex' : 'none'
}

// ── B12: Offline indicator ─────────────────────────────────────
function updateOnlineStatus() {
  const badge = document.getElementById('offlineBadge')
  if (badge) badge.style.display = navigator.onLine ? 'none' : 'inline-block'
}

// ── B14: Weekly subject stats ──────────────────────────────────
function buildStats() {
  const grid = document.getElementById('statsGrid')
  if (!grid) return
  const counts = new Map()
  TIMETABLE[week].forEach((_, di) => {
    for (const b of scheduleFor(week, di)) {
      if (['empty', 'brk', 'holiday'].includes(b.style) || b.untimed) continue
      const count = counts.get(b.label)?.count ?? 0
      counts.set(b.label, { style: b.style, count: count + 1 })
    }
  })
  grid.innerHTML = [...counts]
    .sort(([, a], [, b]) => b.count - a.count)
    .map(([label, { style, count }]) => `<span class="stats-chip" style="border-color:var(--c-${esc(style)});color:var(--c-${esc(style)})">${esc(label)} ×${count}</span>`)
    .join('')
}

// ── B15: Absent day marker ─────────────────────────────────────
function applyAbsentDays() {
  document.querySelectorAll('.tt-table tbody tr').forEach((row, di) => {
    row.classList.toggle('day-absent', absentDays.has(di))
  })
}

// ── B7: Note modal ─────────────────────────────────────────────
function openNoteModal(cellId) {
  const noteKey = 'note-' + cellId.slice(2)   // 'c-odd-0-2' → 'note-odd-0-2'
  currentNoteKey = noteKey
  const cell     = document.getElementById(cellId)
  const subjText = cell.dataset.label
  document.getElementById('lessonInfo').textContent = cell.title
  document.getElementById('noteModalTitle').textContent = subjText + ' · NOTE'
  const n = parseNote(localStorage.getItem(noteKey)) || {}
  document.getElementById('noteInput').value = n.text || ''
  const doneCb = document.getElementById('noteDone')
  if (doneCb) doneCb.checked = !!n.done
  const dueDt  = document.getElementById('noteDue')
  if (dueDt) dueDt.value = n.due || ''
  document.getElementById('noteOverlay').style.display = 'block'
  document.getElementById('noteModal').style.display   = 'block'
  document.getElementById('noteInput').focus()
}

function closeNoteModal() {
  currentNoteKey = null
  document.getElementById('noteOverlay').style.display = 'none'
  document.getElementById('noteModal').style.display   = 'none'
}

function saveNote() {
  if (!currentNoteKey) return
  const text   = document.getElementById('noteInput').value.trim()
  const done   = document.getElementById('noteDone')?.checked || false
  const due    = document.getElementById('noteDue')?.value || ''
  const cellId = 'c-' + currentNoteKey.slice(5)
  const today  = new Date().toISOString().slice(0, 10)
  if (text || done || due) {
    const obj = { text }
    if (done) obj.done = true
    if (due)  obj.due  = due
    localStorage.setItem(currentNoteKey, JSON.stringify(obj))
  } else {
    localStorage.removeItem(currentNoteKey)
  }
  const cell = document.getElementById(cellId)
  if (cell) {
    const hasAny = !!(text || done || due)
    cell.classList.toggle('has-note',  hasAny)
    cell.classList.toggle('note-done', done)
    cell.classList.toggle('note-due',  !!due && !done && due <= today)
  }
  closeNoteModal()
}

function clearNote() {
  if (!currentNoteKey) return
  localStorage.removeItem(currentNoteKey)
  const cellId = 'c-' + currentNoteKey.slice(5)
  document.getElementById(cellId)?.classList.remove('has-note', 'note-done', 'note-due')
  closeNoteModal()
}

// ── Journal ────────────────────────────────────────────────────
function loadJournal() { return localStorage.getItem('journal-v1') || '' }
function saveJournal(text) { localStorage.setItem('journal-v1', text) }

let journalDebounce = null
function initJournal() {
  const ta = document.getElementById('journalText')
  if (!ta) return
  ta.value = loadJournal()
  ta.addEventListener('input', () => {
    clearTimeout(journalDebounce)
    journalDebounce = setTimeout(() => saveJournal(ta.value), 500)
  })
}

// ── Overrides ──────────────────────────────────────────────────
let OVERRIDES = FALLBACK.overrides

// ── Announcements ──────────────────────────────────────────────
let ANNCS = FALLBACK.announcements

function loadAnncsSeen() { return new Set(JSON.parse(localStorage.getItem('anncs-seen') || '[]')) }
function markAnncsSeen(ids) {
  const seen = loadAnncsSeen()
  ids.forEach(id => seen.add(id))
  localStorage.setItem('anncs-seen', JSON.stringify([...seen]))
}

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))

function renderAnncs() {
  const container = document.getElementById('anncsList')
  if (!container) return
  const sorted = [...ANNCS].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
  if (!sorted.length) {
    container.innerHTML = '<p class="anncs-empty">No announcements.</p>'
    return
  }
  container.innerHTML = sorted.map(a => {
    const date = a.createdAt ? new Date(a.createdAt).toLocaleString('en-SG', { dateStyle: 'short', timeStyle: 'short' }) : ''
    const body = a.body ? `<div class="anncs-card-text">${esc(a.body).replace(/\n/g,'<br>')}</div>` : ''
    return `<div class="anncs-card">
      <div class="anncs-card-hd">
        <span class="anncs-cat-pill ${esc(a.category)}">${esc(a.category).toUpperCase()}</span>
        <span class="anncs-card-title">${esc(a.title)}</span>
      </div>
      ${body}
      <div class="anncs-card-meta">${date}</div>
    </div>`
  }).join('')
}

let toastQueue = []
let toastBusy  = false

function showAnncToast(annc) {
  if (!barPrefs.toast) { markAnncsSeen([annc.id]); return }
  toastQueue.push(annc)
  if (!toastBusy) drainToastQueue()
}

function drainToastQueue() {
  if (!toastQueue.length) { toastBusy = false; return }
  toastBusy = true
  const annc = toastQueue.shift()
  const el   = document.getElementById('anncToast')
  const cat  = document.getElementById('anncToastCat')
  const ttl  = document.getElementById('anncToastTitle')
  if (!el) { drainToastQueue(); return }
  cat.textContent  = annc.category.toUpperCase()
  cat.className    = `annc-toast-cat ${annc.category}`
  ttl.textContent  = annc.title
  markAnncsSeen([annc.id])
  el.style.display = 'flex'
  el.classList.add('visible')
  clearTimeout(toastAutoHide)
  toastAutoHide = setTimeout(() => dismissAnncToast(), 6000)
}

let toastAutoHide = null
function dismissAnncToast() {
  const el = document.getElementById('anncToast')
  if (!el) return
  el.classList.remove('visible')
  setTimeout(() => {
    el.style.display = 'none'
    setTimeout(drainToastQueue, 200)
  }, 300)
}

function checkNewAnncs(list) {
  const seen = loadAnncsSeen()
  list.filter(a => a.id && !seen.has(a.id)).forEach(showAnncToast)
}

// ── Events pane ────────────────────────────────────────────────
const EVENT_ICON = { exam: '📝', event: '📅', homework: '📚' }

function renderEvents() {
  const container = document.getElementById('eventsCalList')
  if (!container) return
  const now = Date.now()
  const visible = EXAMS
    .filter(e => calFilter[e.type || 'exam'] !== false)
    .map(e => ({ ...e, ms: new Date(e.date).getTime() }))
    .sort((a, b) => a.ms - b.ms)

  if (!visible.length) {
    container.innerHTML = '<p class="anncs-empty">No upcoming events.</p>'
    return
  }

  container.innerHTML = ''
  for (const ev of visible) {
    const isPast = ev.ms + 86400000 < now
    const daysAway = Math.ceil((ev.ms - now) / 86400000)
    const dayLabel = isPast
      ? 'PAST'
      : daysAway === 0 ? 'TODAY'
      : daysAway === 1 ? 'TOMORROW'
      : `IN ${daysAway} DAYS`

    const savedPref = eventNotifPrefs[ev.id] || null
    const savedAmount = savedPref ? String(savedPref.amount) : ''
    const savedUnit   = savedPref ? savedPref.unit : 'minutes'

    const card = document.createElement('div')
    card.className = 'event-cal-card' + (isPast ? ' past' : '')
    const timeStr = ev.time ? ` · ${ev.time}` : ''
    card.innerHTML = `
      <div class="event-cal-top">
        <span class="events-cat-pill ${esc(ev.type || 'exam')}">${esc((ev.type || 'exam').toUpperCase())}</span>
        <span class="event-cal-label">${esc(ev.label)}</span>
        <span class="event-cal-date">${esc(ev.date)}${esc(timeStr)}</span>
        <span class="event-cal-days ${isPast ? 'past' : ''}">${dayLabel}</span>
      </div>
      ${ev.details ? `<div class="event-cal-details">${esc(ev.details).replace(/\n/g, '<br>')}</div>` : ''}
      <div class="event-notif-row">
        <span class="event-notif-label" id="notif-label-${esc(ev.id)}">REMIND</span>
        <input class="event-notif-amount" type="number" min="1" max="9999"
               placeholder="—" value="${esc(savedAmount)}" title="Leave blank for no reminder"
               aria-labelledby="notif-label-${esc(ev.id)}">
        <select class="event-notif-unit" aria-labelledby="notif-label-${esc(ev.id)}">
          <option value="minutes"${savedUnit === 'minutes' ? ' selected' : ''}>min before</option>
          <option value="hours"${savedUnit === 'hours' ? ' selected' : ''}>hr before</option>
          <option value="days"${savedUnit === 'days' ? ' selected' : ''}>days before</option>
        </select>
      </div>
    `

    const amountInp = card.querySelector('.event-notif-amount')
    const unitSel   = card.querySelector('.event-notif-unit')
    const savePref  = () => {
      const amount = parseInt(amountInp.value)
      if (!amount || amount < 1) {
        delete eventNotifPrefs[ev.id]
      } else {
        eventNotifPrefs[ev.id] = { amount, unit: unitSel.value }
      }
      localStorage.setItem('event-notif-prefs', JSON.stringify(eventNotifPrefs))
      scheduleEventNotifs()
    }
    amountInp.addEventListener('change', savePref)
    unitSel.addEventListener('change', savePref)

    container.appendChild(card)
  }
}

function clearEventNotifs() {
  eventNotifTimeouts.forEach(t => clearTimeout(t))
  eventNotifTimeouts = []
}

const UNIT_MS = { minutes: 60_000, hours: 3_600_000, days: 86_400_000 }

function scheduleEventNotifs() {
  clearEventNotifs()
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const now = Date.now()
  for (const ev of EXAMS) {
    const pref = eventNotifPrefs[ev.id]
    if (!pref || !pref.amount) continue

    const eventDt = new Date(ev.date)
    if (ev.time) {
      const [h, m] = ev.time.split(':').map(Number)
      eventDt.setHours(h, m, 0, 0)
    }
    const offsetMs = pref.amount * (UNIT_MS[pref.unit] || 60_000)
    const fireMs   = eventDt.getTime() - offsetMs
    const delay    = fireMs - now
    if (delay <= 0) continue

    const unitLabel = pref.unit === 'minutes' ? `${pref.amount} min`
                    : pref.unit === 'hours'   ? `${pref.amount} hr`
                    : `${pref.amount} day${pref.amount !== 1 ? 's' : ''}`

    eventNotifTimeouts.push(setTimeout(() => {
      new Notification(ev.label, {
        body: `In ${unitLabel} · ${ev.date}${ev.time ? ' ' + ev.time : ''}`,
        icon: './icon.svg',
        tag:  `event-${ev.id}`
      })
    }, delay))
  }
}

// ── Bottom panel layout ────────────────────────────────────────
const smallScreen = window.matchMedia('(max-width: 640px)').matches
let bottomLayout = localStorage.getItem('bottom-layout') || (smallScreen ? 'single' : 'split')
let activeBottomPane = smallScreen ? 'anncs' : 'journal'

function setBottomLayout(mode) {
  bottomLayout = mode
  localStorage.setItem('bottom-layout', mode)
  const panel  = document.getElementById('bottomPanel')
  const toggle = document.getElementById('bottomPaneToggle')
  if (!panel) return
  panel.classList.toggle('split-mode', mode === 'split')
  panel.classList.toggle('single-mode', mode === 'single')
  if (toggle) toggle.style.display = mode === 'single' ? '' : 'none'
  const splitBtn  = document.getElementById('btnLayoutSplit')
  const singleBtn = document.getElementById('btnLayoutSingle')
  if (splitBtn)  { splitBtn.classList.toggle('active', mode === 'split');  splitBtn.setAttribute('aria-pressed', String(mode === 'split')) }
  if (singleBtn) { singleBtn.classList.toggle('active', mode === 'single'); singleBtn.setAttribute('aria-pressed', String(mode === 'single')) }
  // Pill positioning requires the toolbar to be visible — defer one frame
  requestAnimationFrame(() => movePill('pillLayout', mode === 'split' ? splitBtn : singleBtn))
  if (mode === 'single') setBottomPane(activeBottomPane)
  else {
    document.getElementById('journalPane')?.classList.remove('hidden')
    document.getElementById('eventsPane')?.classList.remove('hidden')
    document.getElementById('anncsPane')?.classList.remove('hidden')
  }
}

function setBottomPane(pane) {
  activeBottomPane = pane
  document.getElementById('journalPane')?.classList.toggle('hidden', pane !== 'journal')
  document.getElementById('eventsPane')?.classList.toggle('hidden', pane !== 'events')
  document.getElementById('anncsPane')?.classList.toggle('hidden', pane !== 'anncs')
  const jBtn = document.getElementById('btnPaneJournal')
  const eBtn = document.getElementById('btnPaneEvents')
  const aBtn = document.getElementById('btnPaneAnncs')
  if (jBtn) { jBtn.classList.toggle('active', pane === 'journal'); jBtn.setAttribute('aria-pressed', String(pane === 'journal')) }
  if (eBtn) { eBtn.classList.toggle('active', pane === 'events');  eBtn.setAttribute('aria-pressed', String(pane === 'events')) }
  if (aBtn) { aBtn.classList.toggle('active', pane === 'anncs');   aBtn.setAttribute('aria-pressed', String(pane === 'anncs')) }
  const activeBtn = pane === 'journal' ? jBtn : pane === 'events' ? eBtn : aBtn
  requestAnimationFrame(() => movePill('pillBottomPane', activeBtn))
}

// ── Bottom panel resize ────────────────────────────────────────
const BOTTOM_MIN_H = 100

function initResize() {
  const handle = document.getElementById('resizeHandle')
  const panel  = document.getElementById('bottomPanel')
  if (!handle || !panel) return

  const saved = parseInt(localStorage.getItem('bottom-height') || '')
  if (!isNaN(saved)) {
    const maxH = Math.round(window.innerHeight * 0.7)
    panel.style.height = Math.min(maxH, Math.max(BOTTOM_MIN_H, saved)) + 'px'
  }

  let dragStartY = 0, dragStartH = 0

  function onMove(clientY) {
    const maxH = Math.round(window.innerHeight * 0.7)
    const dy = dragStartY - clientY
    const h  = Math.min(maxH, Math.max(BOTTOM_MIN_H, dragStartH + dy))
    panel.style.height = h + 'px'
  }
  function onUp() {
    localStorage.setItem('bottom-height', Math.round(parseFloat(panel.style.height) || 260))
    document.removeEventListener('mousemove', onMouseMove)
    document.removeEventListener('mouseup',   onUp)
    document.removeEventListener('touchmove', onTouchMove)
    document.removeEventListener('touchend',  onUp)
    document.body.style.cursor = ''
  }
  function onMouseMove(e) { onMove(e.clientY) }
  function onTouchMove(e) { e.preventDefault(); onMove(e.touches[0].clientY) }

  handle.addEventListener('mousedown', e => {
    dragStartY = e.clientY
    dragStartH = panel.getBoundingClientRect().height
    document.body.style.cursor = 'ns-resize'
    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup',   onUp)
    e.preventDefault()
  })
  handle.addEventListener('touchstart', e => {
    dragStartY = e.touches[0].clientY
    dragStartH = panel.getBoundingClientRect().height
    document.addEventListener('touchmove', onTouchMove, { passive: false })
    document.addEventListener('touchend',  onUp)
  }, { passive: true })
}

// ── B10: PWA install prompt ────────────────────────────────────
function updateInstallBtn() {
  const btn = document.getElementById('installBtn')
  if (btn) btn.style.display = deferredInstallPrompt ? '' : 'none'
}

// ── URL hash sync ──────────────────────────────────────────────
function updateHash() {
  const params = new URLSearchParams()
  const code = encodeTheme(currentTheme)
  if (code) params.set('c', code)
  if (week !== calcWeek()) params.set('w', week)
  const str = params.toString()
  history.replaceState(null, '', str ? '#' + str : location.pathname + location.search)
}

function loadFromHash() {
  const params = new URLSearchParams(location.hash.slice(1))
  const cParam = params.get('c')
  if (cParam) {
    currentTheme = decodeTheme(cParam)
    localStorage.setItem('theme', encodeTheme(currentTheme))
  } else {
    const stored = localStorage.getItem('theme')
    if (stored) currentTheme = decodeTheme(stored)
  }
  const wParam = params.get('w')
  week = (wParam === 'odd' || wParam === 'even') ? wParam : calcWeek()
}

// ── Helpers ────────────────────────────────────────────────────
function fmtMins(m) {
  const h   = Math.floor(m / 60)
  const min = m % 60
  return `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`
}

// ── Table builder ──────────────────────────────────────────────
function buildTable(wk) {
  let html = `<table id="tbl${wk}" class="tt-table hidden"><thead><tr><th class="th-day"></th>`

  ALL_MINS.forEach(m => {
    const start = fmtMins(m)
    const end   = fmtMins(m + 20)
    html += `<th class="th-time">${start}<br>${end}</th>`
  })

  html += '</tr></thead><tbody>'

  TIMETABLE[wk].forEach((_, di) => {
    const blocks = scheduleFor(wk, di)
    const isToday = (di + 1) === getEffectiveDow()
    html += `<tr${isToday ? ' class="today-row"' : ''}>`
    html += `<td class="td-day" title="Tap to mark absent">${DAY_LABELS[di]}</td>`

    let rem = N_COLS
    blocks.forEach((b, bi) => {
      if (rem <= 0) return
      const start = ALL_MINS[N_COLS - rem]
      const sp = Math.min(b.span, rem)
      rem -= sp
      const banner = b.untimed || b.style === 'holiday'
      const isReal = !banner && b.style !== 'empty' && b.style !== 'brk'
      const range = `${fmtMins(start)}–${fmtMins(start + b.span * 20)}`
      const info = banner ? b.label : [range, b.teacher, b.topOnly && 'Top group only'].filter(Boolean).join(' · ')
      const label = b.style === 'empty' ? '' : b.label
      const inner = sp === 1 && label.length > 8 ? ABBREV[b.style] ?? label : label
      let detail = ''
      if (isReal && !b.topOnly && sp > 1) {
        detail = b.teacher && b.teacher.length <= sp * 8
          ? `<span class="teacher">${esc(b.teacher)}</span>`
          : `<span class="dur">${b.span % 3 ? b.span * 20 + ' MIN' : b.span / 3 + ' HR'}</span>`
      }
      const noteClass = noteClasses(`note-${wk}-${di}-${bi}`)
      const classes = [b.style, b.topOnly && 'top-only', banner && 'day-banner'].filter(Boolean).join(' ')
      html += `<td colspan="${sp}"><div class="cell ${esc(classes)}${noteClass}" id="c-${wk}-${di}-${bi}" title="${esc(info)}" data-label="${esc(label)}">
        <span class="subj">${esc(inner)}</span>${detail}
        ${isReal ? '<div class="period-bar"></div>' : ''}
      </div></td>`
    })

    html += '</tr>'
  })

  html += '</tbody></table>'
  return html
}

function showActive() {
  ;['odd', 'even'].forEach(w => {
    const t = document.getElementById('tbl' + w)
    if (t) t.classList.toggle('hidden', w !== week)
  })
}

function rebuild() {
  wrap.querySelectorAll('table').forEach(t => t.remove())
  wrap.insertAdjacentHTML('afterbegin', buildTable('odd') + buildTable('even'))
  showActive()
  applyAbsentDays()
  updateBringBar()
  tick()
}

// ── Week toggle ────────────────────────────────────────────────
function movePill(pillId, btnEl) {
  const p = document.getElementById(pillId)
  if (!p || !btnEl) return
  p.style.left  = btnEl.offsetLeft + 'px'
  p.style.width = btnEl.offsetWidth + 'px'
}

function setWeek(w) {
  week = w
  const oddBtn  = document.getElementById('btnOdd')
  const evenBtn = document.getElementById('btnEven')
  oddBtn.classList.toggle('active',    w === 'odd')
  evenBtn.classList.toggle('active',   w === 'even')
  oddBtn.setAttribute('aria-pressed',  String(w === 'odd'))
  evenBtn.setAttribute('aria-pressed', String(w === 'even'))
  movePill('pillWeek', document.getElementById(w === 'odd' ? 'btnOdd' : 'btnEven'))
  showActive()
  updateBringBar()
  tick()
  scrollToNow()
  updateHash()
  scheduleClassNotifs()
}

window.setWeek = setWeek

// ── Time logic ─────────────────────────────────────────────────
function nowMins() {
  const n = new Date()
  return n.getHours() * 60 + n.getMinutes()
}

function colPositions() {
  const tbl = document.getElementById('tbl' + week)
  if (!tbl) return null
  const ths = tbl.querySelectorAll('thead th')
  const wr  = wrap.getBoundingClientRect()
  const cols = []

  for (let i = 1; i < ths.length; i++) {
    const r = ths[i].getBoundingClientRect()
    cols.push({
      l: r.left  - wr.left + wrap.scrollLeft,
      r: r.right - wr.left + wrap.scrollLeft,
      s: ALL_MINS[i - 1],
      e: i < ths.length - 1 ? ALL_MINS[i] : END_MIN
    })
  }
  return cols
}

function tick() {
  const nm           = getEffectiveMins()
  const nowBar       = document.getElementById('nowBar')
  const nowSubj      = document.getElementById('nowSubj')
  const nowCountdown = document.getElementById('nowCountdown')
  const nextBar      = document.getElementById('nextBar')
  const nextSubj     = document.getElementById('nextSubj')
  const nextTime     = document.getElementById('nextTime')
  const glanceBar    = document.getElementById('glanceBar')

  const weekday = getEffectiveDow() >= 1 && getEffectiveDow() <= 5 && (demoMode || calcTermWeek())
  const inHours = nm >= ALL_MINS[0] && nm < END_MIN

  document.querySelectorAll('.cell.now').forEach(c => c.classList.remove('now'))
  document.querySelectorAll('.period-bar').forEach(b => { b.style.width = '0' })

  const upcomingBar = document.getElementById('upcomingBar')

  const todayHol = !demoMode ? holidayForDate(new Date()) : null

  if (!weekday || !inHours || todayHol) {
    tl.style.display     = 'none'
    nowBar.style.display = 'none'
    if (nextBar) nextBar.style.display = 'none'
    if (glanceBar) glanceBar.style.display = 'none'

    if (upcomingBar) {
      const dow = getEffectiveDow()
      const isBeforeSchool = !todayHol && weekday && nm < ALL_MINS[0]

      if (todayHol) {
        const nextDay  = getNextSchoolDay()
        const endDate  = new Date(localStartOfDay(todayHol.end))
        endDate.setDate(endDate.getDate() + 1) // day after last holiday day = first back
        const daysLeft = Math.max(0, Math.ceil((endDate - Date.now()) / 86_400_000))
        document.getElementById('upcomingLabel').textContent = todayHol.label
        document.getElementById('upcomingDay').textContent   =
          nextDay ? 'BACK ' + DAY_LABELS[nextDay.getDay() - 1].toUpperCase() : '—'
        const detail = document.getElementById('upcomingDetail')
        detail.textContent = daysLeft === 1 ? 'LAST DAY' : `${daysLeft} DAYS LEFT`
        detail.classList.remove('has-sw')
      } else if (isBeforeSchool) {
        const sched  = scheduleFor(week, dow - 1)
        const first  = firstRealBlock(sched)
        const minsTo = first ? first.startMin - nm : null
        const hasSW  = sched.some(b => b.style === 'sw')
        const detail = document.getElementById('upcomingDetail')
        document.getElementById('upcomingLabel').textContent = 'TODAY'
        document.getElementById('upcomingDay').textContent   = DAY_LABELS[dow - 1].toUpperCase() + ' · ' + week.toUpperCase()
        detail.textContent = first?.block.untimed ? first.block.label : first
          ? first.block.label + ' · ' + fmtMins(first.startMin) + ' · in ' + minsTo + ' MIN' + (hasSW ? ' · ⚡ S&W' : '')
          : ''
        detail.classList.toggle('has-sw', hasSW)
      } else {
        const d = getNextSchoolDay()
        if (!d) { upcomingBar.style.display = 'none'; return }
        const nextDow  = d.getDay()
        const nextWk   = weekForDate(d)
        const sched    = scheduleFor(nextWk, nextDow - 1, d)
        const hasSW    = sched.some(b => b.style === 'sw')
        const subjList = [...new Set(
          sched.filter(b => b.style !== 'empty' && b.style !== 'brk').map(b => b.label)
        )]
        const detail = document.getElementById('upcomingDetail')
        document.getElementById('upcomingLabel').textContent = 'NEXT'
        document.getElementById('upcomingDay').textContent   = DAY_LABELS[nextDow - 1].toUpperCase() + ' · ' + nextWk.toUpperCase()
        detail.textContent = subjList.join(' · ') + (hasSW ? ' · ⚡ S&W' : '')
        detail.classList.toggle('has-sw', hasSW)
      }
      upcomingBar.style.display = barPrefs.upcoming ? 'flex' : 'none'
    }
    return
  }

  if (upcomingBar) upcomingBar.style.display = 'none'

  // Find current slot index
  let nowP = -1
  for (let i = 0; i < ALL_MINS.length; i++) {
    const e = i < ALL_MINS.length - 1 ? ALL_MINS[i + 1] : END_MIN
    if (nm >= ALL_MINS[i] && nm < e) { nowP = i; break }
  }

  const di  = getEffectiveDow() - 1
  const day = scheduleFor(week, di)

  if (day && nowP >= 0) {
    let pIdx        = 0
    let activeBlock = null
    let nextBlock   = null

    for (let bi = 0; bi < day.length; bi++) {
      const b         = day[bi]
      const startSlot = pIdx
      const endSlot   = pIdx + b.span

      if (nowP >= startSlot && nowP < endSlot) {
        activeBlock = { b, bi, startSlot, endSlot }
      } else if (activeBlock && !nextBlock && b.style !== 'empty' && b.style !== 'brk') {
        nextBlock = { b, bi, startSlot }
      }
      pIdx += b.span
    }

    // Highlight active cell
    if (activeBlock && activeBlock.b.style !== 'empty' && activeBlock.b.style !== 'brk') {
      const cell = document.getElementById(`c-${week}-${di}-${activeBlock.bi}`)
      if (cell) cell.classList.add('now')
    }

    // Now bar — only during a real subject
    const isRealClass = activeBlock &&
      activeBlock.b.style !== 'empty' &&
      activeBlock.b.style !== 'brk' &&
      activeBlock.b.label !== '—' && !activeBlock.b.untimed && activeBlock.b.style !== 'holiday'

    let blockEndMin = null
    let minsLeft    = null
    if (isRealClass) {
      blockEndMin = activeBlock.endSlot < ALL_MINS.length
        ? ALL_MINS[activeBlock.endSlot]
        : END_MIN
      minsLeft = blockEndMin - nm
      const blockStartMin = ALL_MINS[activeBlock.startSlot]
      const progress = Math.min(1, (nm - blockStartMin) / (blockEndMin - blockStartMin))
      document.querySelector(`#c-${week}-${di}-${activeBlock.bi} .period-bar`)
        ?.style.setProperty('width', `${progress * 100}%`)
      if (!compactBars && barPrefs.now) {
        nowBar.style.display  = 'flex'
        nowSubj.textContent   = activeBlock.b.label
        if (nowCountdown) nowCountdown.textContent = (minsLeft < 1 ? '< 1' : minsLeft) + ' MIN'
        const nowEndsEl = document.getElementById('nowEnds')
        if (nowEndsEl && day) {
          const ends = lastClassEndMin(day)
          nowEndsEl.textContent = ends ? 'ENDS ' + fmtMins(ends) : ''
        }
      } else {
        nowBar.style.display = 'none'
      }
    } else {
      nowBar.style.display = 'none'
      const nowEndsEl = document.getElementById('nowEnds')
      if (nowEndsEl) nowEndsEl.textContent = ''
    }

    // Next bar — show whenever there's an upcoming class
    let nextStartMin = null
    if (nextBlock && nextBar) {
      nextStartMin = nextBlock.startSlot < ALL_MINS.length
        ? ALL_MINS[nextBlock.startSlot]
        : null
      if (!compactBars && barPrefs.next) {
        nextSubj.textContent  = nextBlock.b.label
        nextTime.textContent  = nextStartMin !== null ? fmtMins(nextStartMin) : ''
        nextBar.style.display = 'flex'
      } else {
        nextBar.style.display = 'none'
      }
    } else if (nextBar) {
      nextBar.style.display = 'none'
    }

    // Glance bar — one-line compact summary
    if (glanceBar) {
      if (compactBars && (isRealClass || nextBlock)) {
        let text = ''
        if (isRealClass && minsLeft !== null) {
          text = `NOW · ${activeBlock.b.label} · ${minsLeft < 1 ? '< 1' : minsLeft} MIN LEFT`
          if (nextBlock) {
            const moreAfter = day.slice(nextBlock.bi + 1)
              .filter(b => b.style !== 'empty' && b.style !== 'brk').length
            text += `  →  NEXT ${nextStartMin !== null ? fmtMins(nextStartMin) + ' · ' : ''}${nextBlock.b.label}`
            if (moreAfter > 0) text += `  ·  ${moreAfter} MORE`
          }
        } else if (nextBlock) {
          text = `NEXT · ${nextBlock.b.label}${nextStartMin !== null ? ' · ' + fmtMins(nextStartMin) : ''}`
        }
        document.getElementById('glanceText').textContent = text
        glanceBar.style.display = 'flex'
      } else {
        glanceBar.style.display = 'none'
      }
    }

  } else {
    nowBar.style.display = 'none'
    if (nextBar) nextBar.style.display = 'none'
    if (glanceBar) glanceBar.style.display = 'none'
  }

  positionTimeLine(nm)
}

function positionTimeLine(nm = getEffectiveMins()) {
  const weekday = getEffectiveDow() >= 1 && getEffectiveDow() <= 5 && (demoMode || calcTermWeek())
  const inHours = nm >= ALL_MINS[0] && nm < END_MIN
  const todayHol = !demoMode ? holidayForDate(new Date()) : null
  if (!weekday || !inHours || todayHol) {
    tl.style.display = 'none'
    return
  }

  const cols = colPositions()
  if (!cols) { tl.style.display = 'none'; return }

  let xPos = null
  for (const c of cols) {
    if (nm >= c.s && nm < c.e) {
      xPos = c.l + (nm - c.s) / (c.e - c.s) * (c.r - c.l)
      break
    }
  }
  if (xPos === null && nm >= cols[cols.length - 1].s) xPos = cols[cols.length - 1].r

  const tbl = document.getElementById('tbl' + week)
  if (xPos !== null && tbl) {
    const thead    = tbl.querySelector('thead')
    const todayRow = tbl.querySelector('tr.today-row')
    const wr       = wrap.getBoundingClientRect()

    if (todayRow) {
      const top = thead.getBoundingClientRect().bottom - wr.top + wrap.scrollTop
      const h   = todayRow.getBoundingClientRect().bottom - thead.getBoundingClientRect().bottom
      tl.style.display = 'block'
      tl.style.left    = xPos + 'px'
      tl.style.top     = top  + 'px'
      tl.style.height  = Math.max(h, 0) + 'px'
    } else {
      tl.style.display = 'none'
    }
  } else {
    tl.style.display = 'none'
  }
}

// ── Settings panel ─────────────────────────────────────────────
function buildSettingsPanel() {
  // Colour grid
  const grid = document.getElementById('themeGrid')
  if (grid) {
    const full = { ...THEME_VARS, ...sanitizeTheme(currentTheme) }
    grid.replaceChildren()
    for (const key of Object.keys(THEME_VARS)) {
      const row = document.createElement('label')
      row.className = 'theme-row'
      const name = document.createElement('span')
      name.className = 'theme-var-name'
      name.textContent = THEME_LABELS[key] || key
      const input = document.createElement('input')
      input.type = 'color'
      input.className = 'theme-color-input'
      input.dataset.key = key
      input.value = full[key]
      row.append(name, input)
      grid.appendChild(row)
    }
    grid.querySelectorAll('input[type=color]').forEach(inp => {
      inp.addEventListener('input', e => {
        currentTheme[e.target.dataset.key] = e.target.value
        applyTheme(currentTheme)
        const code = encodeTheme(currentTheme)
        if (code) localStorage.setItem('theme', code)
        else localStorage.removeItem('theme')
      })
    })
  }

  // Sync demo UI to current state
  const toggle = document.getElementById('demoToggle')
  if (toggle) {
    toggle.checked = demoMode
    const ctrl = document.getElementById('demoControls')
    if (ctrl) ctrl.style.display = demoMode ? 'block' : 'none'
    updateDemoChips()
  }

  applyCompact()
  applyCompactBars()
  applyBarPrefs()
  updateNotifBtns()
  buildStats()
  updateInstallBtn()
}

function openTheme() {
  buildSettingsPanel()
  document.getElementById('themePanel').classList.add('open')
  document.getElementById('themeOverlay').classList.add('open')
}

function closeTheme() {
  document.getElementById('themePanel').classList.remove('open')
  document.getElementById('themeOverlay').classList.remove('open')
  updateHash()
}

document.getElementById('btnTheme').addEventListener('click', openTheme)
document.getElementById('themeClose').addEventListener('click', closeTheme)
document.getElementById('themeOverlay').addEventListener('click', closeTheme)

document.addEventListener('keydown', e => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
  if (e.key === 'Escape') {
    if (document.getElementById('noteModal').style.display !== 'none') { closeNoteModal(); return }
    closeTheme()
    return
  }
  if (document.getElementById('noteModal').style.display !== 'none') return
  if (document.getElementById('themePanel').classList.contains('open')) return
  // B13: keyboard shortcuts — left/right = switch week, s = settings, f = focus mode
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') setWeek(week === 'odd' ? 'even' : 'odd')
  else if (e.key === 's' || e.key === 'S') openTheme()
  else if (e.key === 'f' || e.key === 'F') document.body.classList.toggle('focus-mode')
})

document.getElementById('themeCopyLink').addEventListener('click', () => {
  updateHash()
  const btn = document.getElementById('themeCopyLink')
  navigator.clipboard.writeText(location.href).then(() => {
    btn.textContent = 'COPIED!'
    btn.classList.add('confirm')
    setTimeout(() => { btn.textContent = 'COPY LINK'; btn.classList.remove('confirm') }, 2000)
  }).catch(() => {
    btn.textContent = 'SEE URL BAR'
    setTimeout(() => { btn.textContent = 'COPY LINK' }, 3000)
  })
})

document.getElementById('themeReset').addEventListener('click', () => {
  currentTheme = {}
  applyTheme({})
  localStorage.removeItem('theme')
  buildSettingsPanel()
  updateHash()
})

// ── Demo mode ──────────────────────────────────────────────────
function updateDemoBanner() {
  const banner = document.getElementById('demoBanner')
  const info   = document.getElementById('demoBannerInfo')
  if (!banner) return
  if (!demoMode) { banner.style.display = 'none'; return }
  const dayLabel = ['MON','TUE','WED','THU','FRI'][demoDay - 1] || '?'
  info.textContent = `${week.toUpperCase()} · ${dayLabel} · ${fmtMins(demoMins)}`
  banner.style.display = 'flex'
}

function updateDemoChips() {
  document.querySelectorAll('#demoWeekBtns .demo-chip').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.week === week)
  })
  document.querySelectorAll('#demoDayBtns .demo-chip').forEach(btn => {
    btn.classList.toggle('active', parseInt(btn.dataset.day) === demoDay)
  })
  const h   = Math.floor(demoMins / 60)
  const m   = demoMins % 60
  const inp = document.getElementById('demoTime')
  if (inp) inp.value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// Demo toggle on/off
document.getElementById('demoToggle').addEventListener('change', e => {
  demoMode = e.target.checked
  const ctrl = document.getElementById('demoControls')
  if (ctrl) ctrl.style.display = demoMode ? 'block' : 'none'
  if (!demoMode) {
    const auto = calcWeek()
    if (week !== auto) setWeek(auto)
  }
  updateDemoChips()
  rebuild()
  tick()
  updateDemoBanner()
})

// Week chips
document.getElementById('demoWeekBtns').addEventListener('click', e => {
  const btn = e.target.closest('.demo-chip[data-week]')
  if (!btn) return
  setWeek(btn.dataset.week)
  updateDemoChips()
  updateDemoBanner()
})

// Day chips
document.getElementById('demoDayBtns').addEventListener('click', e => {
  const btn = e.target.closest('.demo-chip[data-day]')
  if (!btn) return
  demoDay = parseInt(btn.dataset.day)
  updateDemoChips()
  rebuild()
  tick()
  updateDemoBanner()
  updateBringBar()
})

// Time input
document.getElementById('demoTime').addEventListener('input', e => {
  const [h, m] = e.target.value.split(':').map(Number)
  if (!isNaN(h) && !isNaN(m)) {
    demoMins = h * 60 + m
    tick()
    updateDemoBanner()
  }
})

// ── Compact mode ───────────────────────────────────────────────
function applyCompact() {
  document.body.classList.toggle('compact', compact)
  const t = document.getElementById('compactToggle')
  if (t) t.checked = compact
}

document.getElementById('compactToggle')?.addEventListener('change', e => {
  compact = e.target.checked
  if (compact) localStorage.setItem('compact', '1')
  else localStorage.removeItem('compact')
  applyCompact()
})

// ── Compact bars ────────────────────────────────────────────────
function applyCompactBars() {
  const t = document.getElementById('compactBarsToggle')
  if (t) t.checked = compactBars
}

document.getElementById('compactBarsToggle')?.addEventListener('change', e => {
  compactBars = e.target.checked
  if (compactBars) localStorage.setItem('compact-bars', '1')
  else localStorage.removeItem('compact-bars')
  tick()
})

// ── Bar visibility prefs ────────────────────────────────────────
function applyBarPrefs() {
  const keys = ['now', 'next', 'upcoming', 'exam', 'bring', 'toast']
  keys.forEach(key => {
    const el = document.getElementById(`barPref-${key}`)
    if (el) el.checked = barPrefs[key]
  })
}

document.getElementById('barPrefsContainer')?.addEventListener('change', e => {
  const key = e.target.dataset.barPref
  if (!key) return
  barPrefs[key] = e.target.checked
  saveBarPrefs()
  tick()
  checkExams()
  updateBringBar()
})

// ── Calendar filter toggles ───────────────────────────────────
;['exam', 'event', 'homework'].forEach(type => {
  const el = document.getElementById(`calFilter-${type}`)
  if (el) el.checked = calFilter[type] !== false
})
document.querySelector('[data-cal-filter]')?.closest('.settings-section')
  ?.addEventListener('change', e => {
    const type = e.target.dataset.calFilter
    if (!type) return
    calFilter[type] = e.target.checked
    localStorage.setItem('cal-filter', JSON.stringify(calFilter))
    renderEvents()
  })

// ── Notifications ──────────────────────────────────────────────
function clearClassNotifs() {
  classNotifTimeouts.forEach(clearTimeout)
  classNotifTimeouts = []
}

function scheduleClassNotifs() {
  clearClassNotifs()
  if (!classNotifEnabled || !('Notification' in window) || Notification.permission !== 'granted') return
  if (demoMode) return
  const dow = todayDow
  if (dow < 1 || dow > 5) return
  const nm    = nowMins()
  if (!calcTermWeek() || holidayForDate(new Date())) return
  const sched = scheduleFor(calcWeek(), dow - 1)
  if (sched[0]?.untimed) return
  let min = ALL_MINS[0]
  for (const b of sched) {
    if (b.style !== 'empty' && b.style !== 'brk') {
      const target = min - 5
      if (target > nm) {
        const delay    = (target - nm) * 60_000
        const label    = b.label
        const startStr = fmtMins(min)
        classNotifTimeouts.push(setTimeout(() => {
          new Notification(`${label} in 5 min`, {
            body: `S3-03 · starts at ${startStr}`,
            icon: './icon.svg',
            tag:  `class-${min}`
          })
        }, delay))
      }
    }
    min += b.span * 20
  }
}

function clearEveNotif() {
  if (eveNotifTimeout) { clearTimeout(eveNotifTimeout); eveNotifTimeout = null }
}

function scheduleEveNotif() {
  clearEveNotif()
  if (!eveNotifEnabled || !('Notification' in window) || Notification.permission !== 'granted') return
  const nm    = nowMins()
  const delay = eveNotifMins > nm
    ? (eveNotifMins - nm) * 60_000
    : (24 * 60 - nm + eveNotifMins) * 60_000
  eveNotifTimeout = setTimeout(() => {
    const tomorrow = getNextSchoolDay()
    if (!tomorrow) return
    const nextDow = tomorrow.getDay()
    const nextWk  = weekForDate(tomorrow)
    const sched   = scheduleFor(nextWk, nextDow - 1, tomorrow)
    const subjects = [...new Set(sched.filter(b => b.style !== 'empty' && b.style !== 'brk').map(b => b.label))]
    const hasSW   = sched.some(b => b.style === 'sw')
    const body    = subjects.join(' · ') + (hasSW ? '\n⚡ S&W — bring PE kit!' : '')
    new Notification(`Next school day: ${DAY_LABELS[nextDow - 1].toUpperCase()} · ${nextWk.toUpperCase()}`, {
      body, icon: './icon.svg', tag: 'eve-reminder'
    })
    scheduleEveNotif()
  }, delay)
}

function updateNotifBtns() {
  const classBtn  = document.getElementById('notifClassBtn')
  const eveBtn    = document.getElementById('notifEveBtn')
  const timeRow   = document.getElementById('notifTimeRow')
  const timeInp   = document.getElementById('notifTime')
  const supported = 'Notification' in window
  const denied    = supported && Notification.permission === 'denied'

  if (classBtn) {
    classBtn.disabled    = !supported || denied
    classBtn.textContent = !supported ? 'N/A' : denied ? 'BLOCKED' : classNotifEnabled ? 'DISABLE' : 'ENABLE'
    classBtn.classList.toggle('confirm', classNotifEnabled)
  }
  if (eveBtn) {
    eveBtn.disabled    = !supported || denied
    eveBtn.textContent = !supported ? 'N/A' : denied ? 'BLOCKED' : eveNotifEnabled ? 'DISABLE' : 'ENABLE'
    eveBtn.classList.toggle('confirm', eveNotifEnabled)
  }
  if (timeRow) timeRow.style.display = eveNotifEnabled ? 'flex' : 'none'
  if (timeInp) {
    const h = Math.floor(eveNotifMins / 60)
    const m = eveNotifMins % 60
    timeInp.value = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
}

document.getElementById('notifClassBtn')?.addEventListener('click', async () => {
  if (!('Notification' in window)) return
  if (classNotifEnabled) {
    classNotifEnabled = false
    localStorage.removeItem('classNotif')
    clearClassNotifs()
  } else {
    const perm = await Notification.requestPermission()
    classNotifEnabled = perm === 'granted'
    if (classNotifEnabled) { localStorage.setItem('classNotif', '1'); scheduleClassNotifs() }
  }
  updateNotifBtns()
})

document.getElementById('notifEveBtn')?.addEventListener('click', async () => {
  if (!('Notification' in window)) return
  if (eveNotifEnabled) {
    eveNotifEnabled = false
    localStorage.removeItem('eveNotif')
    clearEveNotif()
  } else {
    const perm = await Notification.requestPermission()
    eveNotifEnabled = perm === 'granted'
    if (eveNotifEnabled) { localStorage.setItem('eveNotif', '1'); scheduleEveNotif() }
  }
  updateNotifBtns()
})

document.getElementById('notifTime')?.addEventListener('input', e => {
  const [h, m] = e.target.value.split(':').map(Number)
  if (!isNaN(h) && !isNaN(m)) {
    eveNotifMins = h * 60 + m
    localStorage.setItem('eveNotifTime', String(eveNotifMins))
    if (eveNotifEnabled) scheduleEveNotif()
  }
})

// ── Init ───────────────────────────────────────────────────────
setTimeout(async () => {
  loadFromHash()
  applyTheme(currentTheme)
  applyCompact()

  const tw = calcTermWeek()
  const termPillEl = document.getElementById('termPill')
  if (termPillEl) termPillEl.textContent = tw ? `T${tw.term} W${tw.week}` : ''

  const bp = calcDaysToBreak()
  const breakPillEl = document.getElementById('breakPill')
  if (breakPillEl && bp && bp.days > 0 && bp.days <= 30) {
    breakPillEl.textContent = `${bp.days}D TO BREAK`
    breakPillEl.style.display = ''
  }

  classNotifEnabled = !!localStorage.getItem('classNotif') && 'Notification' in window && Notification.permission === 'granted'
  eveNotifEnabled   = !!localStorage.getItem('eveNotif')   && 'Notification' in window && Notification.permission === 'granted'
  const storedEve   = parseInt(localStorage.getItem('eveNotifTime') || '')
  if (!isNaN(storedEve)) eveNotifMins = storedEve
  if (classNotifEnabled) scheduleClassNotifs()
  if (eveNotifEnabled)   scheduleEveNotif()

  const activeBtn   = document.getElementById(week === 'odd' ? 'btnOdd' : 'btnEven')
  const inactiveBtn = document.getElementById(week === 'odd' ? 'btnEven' : 'btnOdd')
  activeBtn.classList.add('active')
  activeBtn.setAttribute('aria-pressed', 'true')
  inactiveBtn.classList.remove('active')
  inactiveBtn.setAttribute('aria-pressed', 'false')
  movePill('pillWeek', activeBtn)

  // Render immediately with fallback (hardcoded) data
  rebuild()
  checkExams()

  // Fetch live data; re-render timetable/exams only when updatedAt changes.
  // Polls /api/version every POLL_MS while the tab is visible. /api/data is
  // only fetched when the version differs from what we last applied, or on
  // the very first load. Hidden tabs pause polling and CSS animations.
  let lastUpdatedAt = undefined // undefined = never loaded; null = loaded, no saves yet

  async function applyRemoteData(remote) {
    const remoteAnncs = Array.isArray(remote.announcements) ? remote.announcements : []
    checkNewAnncs(remoteAnncs)
    ANNCS = remoteAnncs
    renderAnncs()

    OVERRIDES = Array.isArray(remote.overrides) ? remote.overrides : []

    installCustomStyles(remote.customSubjects ?? [])

    if (typeof remote.extendedHours === 'boolean') {
      const isExtended = N_COLS === 30
      if (remote.extendedHours !== isExtended) setExtendedHours(remote.extendedHours)
    }

    if (lastUpdatedAt !== undefined && remote.updatedAt === lastUpdatedAt) return
    lastUpdatedAt = remote.updatedAt ?? null
    if (remote.timetable) TIMETABLE = remote.timetable
    if (Array.isArray(remote.exams)) EXAMS = remote.exams
    rebuild()
    scheduleClassNotifs()
    checkExams()
    renderEvents()
    scheduleEventNotifs()
  }

  refreshData = async function() {
    if (document.hidden && lastUpdatedAt !== undefined) return
    try {
      // Skip the full blob fetch if the version token says nothing has changed.
      // On initial load (lastUpdatedAt === undefined) always fetch.
      if (lastUpdatedAt !== undefined) {
        try {
          const vRes = await fetch('/api/version', { cache: 'no-store' })
          if (vRes.ok) {
            const { updatedAt } = await vRes.json()
            if (updatedAt === lastUpdatedAt) return // nothing changed — skip blob read
          }
        } catch {
          // version check failed — fall through to full fetch
        }
      }

      const res = await fetch('/api/data', { cache: 'no-store' })
      if (!res.ok) return
      await applyRemoteData(await res.json())
    } catch {
      // Offline or server unavailable — keep current data
    }
  }

  await refreshData()
  if (document.hidden) {
    document.documentElement.classList.add('tab-hidden')
  } else {
    startLivePoll()
    startTickClock()
  }

  scrollToNow()
  updateOnlineStatus()
  initJournal()
  renderAnncs()
  renderEvents()
  setBottomLayout(bottomLayout)
  initResize()
}, 50)

// ── B3: Touch swipe to switch week ────────────────────────────
wrap.addEventListener('touchstart', e => {
  touchStartX           = e.touches[0].clientX
  touchStartY           = e.touches[0].clientY
  touchStartScrollLeft  = wrap.scrollLeft
}, { passive: true })

wrap.addEventListener('touchend', e => {
  if (touchStartX === null) return
  const dx              = e.changedTouches[0].clientX - touchStartX
  const dy              = Math.abs(e.changedTouches[0].clientY - touchStartY)
  const didScroll       = Math.abs(wrap.scrollLeft - touchStartScrollLeft) > 8
  if (!didScroll && Math.abs(dx) > 55 && Math.abs(dx) > dy * 2) setWeek(week === 'odd' ? 'even' : 'odd')
  touchStartX = null
}, { passive: true })

// ── B7: Note & B15: Absent day — wrap click delegation ────────
wrap.addEventListener('click', e => {
  const dayTd = e.target.closest('.td-day')
  if (dayTd) {
    const row   = dayTd.closest('tr')
    const tbody = row.closest('tbody')
    if (!tbody) return
    const di = Array.from(tbody.querySelectorAll('tr')).indexOf(row)
    if (absentDays.has(di)) absentDays.delete(di)
    else absentDays.add(di)
    localStorage.setItem('absentDays', JSON.stringify([...absentDays]))
    applyAbsentDays()
    return
  }
  const cell = e.target.closest('.cell:not(.empty):not(.brk)')
  if (!cell || !cell.id.startsWith('c-')) return
  openNoteModal(cell.id)
})

// ── Announcement toast close ───────────────────────────────────
document.getElementById('anncToastClose')?.addEventListener('click', dismissAnncToast)

// ── B7: Note modal buttons ─────────────────────────────────────
document.getElementById('noteSave')?.addEventListener('click', saveNote)
document.getElementById('noteClear')?.addEventListener('click', clearNote)
document.getElementById('noteModalClose')?.addEventListener('click', closeNoteModal)
document.getElementById('noteOverlay')?.addEventListener('click', closeNoteModal)
document.getElementById('noteInput')?.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveNote()
  if (e.key === 'Escape') closeNoteModal()
})

// ── B9: Print ──────────────────────────────────────────────────
document.getElementById('printBtn')?.addEventListener('click', () => {
  closeTheme()
  setTimeout(() => window.print(), 300)
})

// ── B10: PWA install ───────────────────────────────────────────
window.addEventListener('beforeinstallprompt', e => {
  e.preventDefault()
  deferredInstallPrompt = e
  updateInstallBtn()
})

document.getElementById('installBtn')?.addEventListener('click', async () => {
  if (!deferredInstallPrompt) return
  deferredInstallPrompt.prompt()
  const { outcome } = await deferredInstallPrompt.userChoice
  if (outcome === 'accepted') deferredInstallPrompt = null
  updateInstallBtn()
})

// ── B12: Online/offline ────────────────────────────────────────
window.addEventListener('online',  updateOnlineStatus)
window.addEventListener('offline', updateOnlineStatus)

let pollTimer = null
let tickTimeout = null
let tickInterval = null
let scrollTickRaf = 0
let refreshData = async () => {}

function stopLivePoll() {
  if (pollTimer) { clearInterval(pollTimer); pollTimer = null }
}

function startLivePoll() {
  stopLivePoll()
  pollTimer = setInterval(() => { refreshData() }, POLL_MS)
}

function stopTickClock() {
  if (tickTimeout) { clearTimeout(tickTimeout); tickTimeout = null }
  if (tickInterval) { clearInterval(tickInterval); tickInterval = null }
}

function startTickClock() {
  stopTickClock()
  const delay = Math.max(250, TICK_MS - (Date.now() % TICK_MS))
  tickTimeout = setTimeout(() => {
    tickTimeout = null
    tick()
    tickInterval = setInterval(tick, TICK_MS)
  }, delay)
}

function onVisibilityChange() {
  const hidden = document.hidden
  document.documentElement.classList.toggle('tab-hidden', hidden)
  if (hidden) {
    stopLivePoll()
    stopTickClock()
    return
  }
  tick()
  refreshData()
  startLivePoll()
  startTickClock()
}

document.addEventListener('visibilitychange', onVisibilityChange)

wrap.addEventListener('scroll', () => {
  if (scrollTickRaf) return
  scrollTickRaf = requestAnimationFrame(() => {
    scrollTickRaf = 0
    positionTimeLine()
  })
}, { passive: true })

    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').then(reg => {
        reg.addEventListener('updatefound', () => {
          const w = reg.installing
          w.addEventListener('statechange', () => {
            if (w.state === 'installed' && navigator.serviceWorker.controller) {
              document.getElementById('swUpdateBar').style.display = 'flex'
            }
          })
        })
      })
    }

document.getElementById('btnOdd').addEventListener('click', () => setWeek('odd'))
document.getElementById('btnEven').addEventListener('click', () => setWeek('even'))
document.getElementById('btnPaneJournal').addEventListener('click', () => setBottomPane('journal'))
document.getElementById('btnPaneEvents').addEventListener('click', () => setBottomPane('events'))
document.getElementById('btnPaneAnncs').addEventListener('click', () => setBottomPane('anncs'))
document.getElementById('btnLayoutSplit').addEventListener('click', () => setBottomLayout('split'))
document.getElementById('btnLayoutSingle').addEventListener('click', () => setBottomLayout('single'))
document.getElementById('swRefresh').addEventListener('click', () => location.reload())
