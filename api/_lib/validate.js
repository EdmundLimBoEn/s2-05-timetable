const BUILT_IN_STYLES = new Set([
  'el','math','sci','hum','mt','sw','cce','hsl','hbl','cm','admt','ict','brk','empty','holiday'
])
const WEEKS   = ['odd', 'even']
const N_DAYS  = 5
const SPAN_TOTAL = 30

const VALID_CATEGORIES = new Set(['general', 'homework', 'exam', 'event'])
const CUSTOM_KEY_RE   = /^[a-z][a-z0-9_-]{0,30}$/
const HEX_COLOR_RE    = /^#[0-9a-fA-F]{6}$/

function validateCustomSubjects(subjects, path, errors) {
  const seen = new Set()
  subjects.forEach((s, i) => {
    const p = `${path}[${i}]`
    if (!s || typeof s !== 'object' || Array.isArray(s)) {
      errors.push(`${p} must be an object`)
      return
    }
    if (typeof s.key !== 'string' || !CUSTOM_KEY_RE.test(s.key))
      errors.push(`${p}.key must match /^[a-z][a-z0-9_-]{0,30}$/`)
    else if (BUILT_IN_STYLES.has(s.key))
      errors.push(`${p}.key "${s.key}" collides with a built-in subject`)
    else if (seen.has(s.key))
      errors.push(`${p}.key "${s.key}" is a duplicate`)
    else
      seen.add(s.key)
    if (typeof s.label !== 'string' || !s.label.trim() || s.label.length > 40)
      errors.push(`${p}.label must be a non-empty string ≤40 chars`)
    if (typeof s.abbrev !== 'string' || !s.abbrev.trim() || s.abbrev.length > 8)
      errors.push(`${p}.abbrev must be a non-empty string ≤8 chars`)
    if (!HEX_COLOR_RE.test(s.color))
      errors.push(`${p}.color must be a 6-digit hex color (got "${s.color}")`)
    if (typeof s.bgOpacity !== 'number' || s.bgOpacity < 0 || s.bgOpacity > 1)
      errors.push(`${p}.bgOpacity must be a number in [0, 1]`)
    if (!HEX_COLOR_RE.test(s.textColor))
      errors.push(`${p}.textColor must be a 6-digit hex color (got "${s.textColor}")`)
  })
  return seen
}

export function validateData(body) {
  const errors = []
  if (!body || typeof body !== 'object') return ['Invalid payload']

  const { timetable, exams, announcements, overrides } = body

  // Validate customSubjects first so we can use the keys during style checks
  const rawCustomSubjects = Array.isArray(body.customSubjects) ? body.customSubjects : []
  if (body.customSubjects !== undefined && !Array.isArray(body.customSubjects)) {
    errors.push('customSubjects must be an array')
  } else {
    validateCustomSubjects(rawCustomSubjects, 'customSubjects', errors)
  }
  const globalCustomKeys = new Set(rawCustomSubjects.map(s => s.key))
  const allValidStyles = key => BUILT_IN_STYLES.has(key) || globalCustomKeys.has(key)

  function validateDay(day, path) {
    if (!Array.isArray(day)) {
      errors.push(`${path} must be an array`)
      return
    }
    let total = 0
    day.forEach((block, i) => {
      const p = `${path}[${i}]`
      if (!block || typeof block !== 'object') {
        errors.push(`${p} must be a block`)
        return
      }
      if (typeof block.label !== 'string' || !block.label.trim()) errors.push(`${p}.label required`)
      if (!allValidStyles(block.style)) errors.push(`${p}.style "${block.style}" is unknown`)
      if (block.teacher !== undefined && typeof block.teacher !== 'string') errors.push(`${p}.teacher must be a string`)
      if (block.topOnly !== undefined && typeof block.topOnly !== 'boolean') errors.push(`${p}.topOnly must be boolean`)
      if (!Number.isInteger(block.span) || block.span < 1 || block.span > SPAN_TOTAL) {
        errors.push(`${p}.span must be an integer 1–${SPAN_TOTAL}`)
      } else {
        total += block.span
      }
    })
    if (total !== SPAN_TOTAL) {
      errors.push(`${path} spans total ${total} — must be exactly ${SPAN_TOTAL} (07:40–17:40, 20 minutes each)`)
    }
  }

  // Validate timetable
  if (!timetable || typeof timetable !== 'object') {
    errors.push('Missing timetable object')
    return errors
  }

  for (const week of WEEKS) {
    if (!Array.isArray(timetable[week]) || timetable[week].length !== N_DAYS) {
      errors.push(`timetable.${week} must have exactly ${N_DAYS} days`)
      continue
    }

    timetable[week].forEach((day, di) => validateDay(day, `timetable.${week}[${di}]`))
  }

  const VALID_EVENT_TYPES = new Set(['exam', 'event', 'homework'])

  // Validate exams/events
  if (!Array.isArray(exams)) {
    errors.push('Missing exams array')
  } else {
    exams.forEach((e, i) => {
      if (typeof e.label !== 'string' || !e.label.trim()) {
        errors.push(`exams[${i}].label must be a non-empty string`)
      }
      if (!/^\d{4}-\d{2}-\d{2}$/.test(e.date)) {
        errors.push(`exams[${i}].date must be YYYY-MM-DD (got "${e.date}")`)
      }
      if (e.type !== undefined && !VALID_EVENT_TYPES.has(e.type)) {
        errors.push(`exams[${i}].type must be one of: ${[...VALID_EVENT_TYPES].join(', ')}`)
      }
      if (e.details !== undefined && (typeof e.details !== 'string' || e.details.length > 2000)) {
        errors.push(`exams[${i}].details must be a string ≤2000 chars`)
      }
      if (e.time !== undefined && e.time !== null && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.time)) {
        errors.push(`exams[${i}].time must be HH:MM (24-hour) or null`)
      }
      if (e.endTime !== undefined && e.endTime !== null && !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.endTime)) {
        errors.push(`exams[${i}].endTime must be HH:MM (24-hour) or null`)
      }
      if (e.autoRemove !== undefined && e.autoRemove !== null) {
        const ar = e.autoRemove
        if (typeof ar !== 'object' || Array.isArray(ar)) {
          errors.push(`exams[${i}].autoRemove must be an object or null`)
        } else {
          if (typeof ar.enabled !== 'boolean')
            errors.push(`exams[${i}].autoRemove.enabled must be boolean`)
          if (!['start', 'end'].includes(ar.anchor))
            errors.push(`exams[${i}].autoRemove.anchor must be "start" or "end"`)
          if (!Number.isInteger(ar.offsetMinutes) || Math.abs(ar.offsetMinutes) > 10080)
            errors.push(`exams[${i}].autoRemove.offsetMinutes must be an integer within ±10080`)
        }
      }
    })
  }

  // Validate announcements (optional field — absent means no change)
  if (announcements !== undefined) {
    if (!Array.isArray(announcements)) {
      errors.push('announcements must be an array')
    } else {
      announcements.forEach((a, i) => {
        if (typeof a.title !== 'string' || !a.title.trim() || a.title.length > 100) {
          errors.push(`announcements[${i}].title must be a non-empty string ≤100 chars`)
        }
        if (typeof a.body !== 'string' || a.body.length > 5000) {
          errors.push(`announcements[${i}].body must be a string ≤5000 chars`)
        }
        if (!VALID_CATEGORIES.has(a.category)) {
          errors.push(`announcements[${i}].category must be one of: ${[...VALID_CATEGORIES].join(', ')}`)
        }
        if (a.eventDate !== undefined && a.eventDate !== null &&
            !/^\d{4}-\d{2}-\d{2}$/.test(a.eventDate)) {
          errors.push(`announcements[${i}].eventDate must be YYYY-MM-DD or null`)
        }
      })
    }
  }

  // Validate overrides (optional field — absent means no change)
  if (overrides !== undefined) {
    if (!Array.isArray(overrides)) {
      errors.push('overrides must be an array')
    } else {
      const seen = new Set()
      overrides.forEach((o, i) => {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(o.date))
          errors.push(`overrides[${i}].date must be YYYY-MM-DD`)
        if (seen.has(o.date))
          errors.push(`overrides[${i}] duplicate date "${o.date}"`)
        seen.add(o.date)
        if (!['holiday', 'custom'].includes(o.type))
          errors.push(`overrides[${i}].type must be holiday or custom`)
        if (typeof o.label !== 'string' || !o.label.trim())
          errors.push(`overrides[${i}].label required`)
        if (o.type === 'custom') validateDay(o.blocks, `overrides[${i}].blocks`)
      })
    }
  }

  return errors
}
