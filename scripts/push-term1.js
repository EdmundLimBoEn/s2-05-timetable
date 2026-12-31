import { isDeepStrictEqual } from 'node:util'
import { SEED } from '../api/_lib/seed.js'
import { validateData } from '../api/_lib/validate.js'

const { TIMETABLE_API_URL, TIMETABLE_API_TOKEN } = process.env
if (!TIMETABLE_API_URL || !TIMETABLE_API_TOKEN) {
  throw new Error('Set TIMETABLE_API_URL and TIMETABLE_API_TOKEN')
}
const base = new URL(TIMETABLE_API_URL)
if (base.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(base.hostname)) {
  throw new Error('Use HTTPS outside localhost')
}

async function request(path, body) {
  const res = await fetch(new URL(path, base), {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${TIMETABLE_API_TOKEN}`, 'Content-Type': 'application/json' },
    redirect: 'error',
    body: body && JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`${path} returned HTTP ${res.status}`)
  return res.json()
}

const current = await request('/api/admin-data')
const payload = { ...current, timetable: SEED.timetable, extendedHours: SEED.extendedHours }
for (const [field, key] of [['announcements', 'id'], ['overrides', 'date'], ['customSubjects', 'key']]) {
  const existing = current[field] ?? []
  const additions = SEED[field].filter(item => {
    const match = existing.find(value => value[key] === item[key])
    if (!match) return true
    if (!Object.keys(item).every(k => isDeepStrictEqual(match[k], item[k]))) {
      throw new Error(`Review conflicting ${field} entry ${item[key]} before importing`)
    }
    return false
  })
  payload[field] = [...additions, ...existing]
}

const errors = validateData(payload)
if (errors.length) throw new Error(errors.join('\n'))
if (isDeepStrictEqual(current, payload)) {
  console.log('S3-03 Term 1 is already installed')
} else if (process.argv.includes('--apply')) {
  const saved = await request('/api/save', payload)
  if (!saved.ok) throw new Error('Save failed')
  console.log(`Saved S3-03 Term 1 at ${saved.updatedAt}`)
} else {
  console.log(`Dry run for ${base.origin}. Use --apply to replace both weeks and add Term 1 notices, overrides and subjects.`)
}
