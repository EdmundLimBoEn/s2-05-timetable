// S3-03 Admin Dashboard

const BUILTIN_SUBJECT_DISPLAY = {
  el:    'English (EL)',
  math:  'INT MATH',
  sci:   'Science',
  hum:   'Humanities',
  mt:    'Chinese (CL)',
  sw:    'Sports & Wellness (S&W)',
  cce:   'CCE / Assembly',
  hsl:   'HSL',
  hbl:   'Home-Based Learning (HBL)',
  cm:    'Class Management (CM)',
  admt:  'ADMT',
  ict:   'ICT',
  brk:   'Break',
  empty: 'Empty / Free period'
}

// Mutable display map — rebuilt on each renderSubjects()
let SUBJECT_DISPLAY = { ...BUILTIN_SUBJECT_DISPLAY }

const BUILTIN_DEFAULT_LABELS = {
  el: 'EL', math: 'INT MATH', sci: 'SCI', hum: 'Humanities',
  mt: 'Chinese', sw: 'S&W', cce: 'CCE / Assembly', hsl: 'HSL',
  hbl: 'HBL', cm: 'CM(CT)', admt: 'ADMT', ict: 'ICT',
  brk: 'BREAK', empty: '—'
}

let DEFAULT_LABELS = { ...BUILTIN_DEFAULT_LABELS }

const DAY_LABELS = ['MON', 'TUE', 'WED', 'THU', 'FRI']
const SPAN_TOTAL = 30

// Returns merged built-in + custom subject keys for dropdowns
function getSubjectKeys() {
  return [
    ...Object.keys(BUILTIN_SUBJECT_DISPLAY),
    ...(editingData.customSubjects ?? []).map(s => s.key)
  ]
}

// ── State ─────────────────────────────────────────────────────
let activeWeek = 'odd'
let editingData = { timetable: { odd: [], even: [] }, exams: [], announcements: [], overrides: [], extendedHours: false, customSubjects: [] }
let serverData  = null   // last confirmed saved state

// ── Boot ──────────────────────────────────────────────────────
async function init() {
  try {
    const me = await apiFetch('/api/me')
    document.getElementById('adminUser').textContent = me.username
  } catch {
    show('loginSection')
    return
  }

  try {
    const data = await apiFetch('/api/admin-data')
    serverData  = data
    editingData = deepClone(data)
    editingData.announcements  = editingData.announcements  ?? []
    editingData.overrides      = editingData.overrides      ?? []
    editingData.extendedHours  = editingData.extendedHours  ?? false
    editingData.customSubjects = editingData.customSubjects ?? []
    renderLastSaved(data)
  } catch {
    showToast('Could not load timetable data.', 'error')
  }

  show('dashboard')
  renderSubjects()
  renderTimetable()
  renderEvents()
  renderAnnouncements()
  renderOverrides()
  renderHoursToggle()
}

// ── Fetch helper ──────────────────────────────────────────────
async function apiFetch(url, options = {}) {
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }))
    throw new Error(err.error || (Array.isArray(err.errors) && err.errors.join('; ')) || res.statusText)
  }
  return res.json()
}

// ── Timetable renderer ────────────────────────────────────────
function renderTimetable() {
  const container = document.getElementById('dayCards')
  container.innerHTML = ''

  for (let di = 0; di < 5; di++) {
    container.appendChild(buildDayCard(di))
  }

  validateAll()
}

function buildDayCard(di) {
  const card = document.createElement('div')
  card.className = 'day-card'
  card.dataset.di = di

  const hdr = document.createElement('div')
  hdr.className = 'day-card-hdr'
  hdr.innerHTML = `
    <span class="day-name">${DAY_LABELS[di]}</span>
    <span class="span-counter" id="spanCounter-${di}">0 / ${SPAN_TOTAL}</span>
  `
  card.appendChild(hdr)

  const rows = document.createElement('div')
  rows.className = 'day-rows'
  rows.id = `dayRows-${di}`
  card.appendChild(rows)

  const addBtn = document.createElement('button')
  addBtn.className = 'row-add-btn'
  addBtn.textContent = '+ add row'
  addBtn.addEventListener('click', () => addRow(di))
  card.appendChild(addBtn)

  renderDayRows(di, rows)
  return card
}

function renderDayRows(di, container) {
  container = container || document.getElementById(`dayRows-${di}`)
  if (!container) return
  const blocks = editingData.timetable[activeWeek][di] || []
  container.innerHTML = ''

  blocks.forEach((block, bi) => {
    const row = document.createElement('div')
    row.className = 'form-row'
    row.dataset.di = di
    row.dataset.bi = bi

    // Subject select
    const sel = document.createElement('select')
    sel.className = 'subj-select'
    getSubjectKeys().forEach(key => {
      const opt = document.createElement('option')
      opt.value = key
      opt.textContent = SUBJECT_DISPLAY[key] || key
      if (key === block.style) opt.selected = true
      sel.appendChild(opt)
    })
    sel.addEventListener('change', () => {
      delete block.teacher
      delete block.topOnly
      block.style = sel.value
      block.label = DEFAULT_LABELS[sel.value] || sel.value
      validateAll()
    })

    // Span input
    const spanWrap = document.createElement('div')
    spanWrap.className = 'span-wrap'
    spanWrap.innerHTML = `<span class="span-label-txt">SLOTS</span>`
    const spanInp = document.createElement('input')
    spanInp.type = 'number'
    spanInp.className = 'span-input'
    spanInp.min = 1
    spanInp.max = 30
    spanInp.value = block.span
    spanInp.addEventListener('input', () => {
      const v = parseInt(spanInp.value)
      block.span = isNaN(v) ? 0 : v
      spanInp.classList.toggle('invalid', isNaN(v) || v < 1 || v > 30)
      validateAll()
    })
    spanWrap.appendChild(spanInp)

    // Delete button
    const delBtn = document.createElement('button')
    delBtn.className = 'btn danger small'
    delBtn.textContent = '✕'
    delBtn.title = 'Remove this row'
    delBtn.addEventListener('click', () => {
      editingData.timetable[activeWeek][di].splice(bi, 1)
      renderDayRows(di)
      validateAll()
    })

    row.appendChild(sel)
    row.appendChild(spanWrap)
    row.appendChild(delBtn)
    container.appendChild(row)
  })
}

function addRow(di) {
  editingData.timetable[activeWeek][di].push({
    label: DEFAULT_LABELS.empty,
    span:  1,
    style: 'empty'
  })
  renderDayRows(di)
  validateAll()
}

// ── Validation ────────────────────────────────────────────────
function validateAll() {
  let allValid = true

  for (let di = 0; di < 5; di++) {
    const blocks = editingData.timetable[activeWeek][di] || []
    const total  = blocks.reduce((s, b) => s + (b.span || 0), 0)
    const valid  = total === SPAN_TOTAL
    if (!valid) allValid = false

    const counter = document.getElementById(`spanCounter-${di}`)
    if (counter) {
      counter.textContent = `${total} / ${SPAN_TOTAL}`
      counter.classList.toggle('invalid', !valid)
    }
  }

  const saveBtn = document.getElementById('saveTimetableBtn')
  if (saveBtn) saveBtn.disabled = !allValid

  return allValid
}

// ── Events renderer ───────────────────────────────────────────
const EVENT_TYPE_LABELS = { exam: 'EXAM', event: 'EVENT', homework: 'HW' }

function renderEvents() {
  const container = document.getElementById('eventsList')
  if (!container) return
  const events = editingData.exams || []
  container.innerHTML = ''

  if (!events.length) {
    const empty = document.createElement('p')
    empty.className = 'exams-empty'
    empty.textContent = 'No events scheduled. Use the form above to add one.'
    container.appendChild(empty)
    return
  }

  const sorted = [...events].sort((a, b) => (a.date || '').localeCompare(b.date || ''))
  sorted.forEach(ev => {
    const i = editingData.exams.indexOf(ev)
    const card = document.createElement('div')
    card.className = 'event-card'

    const topRow = document.createElement('div')
    topRow.className = 'event-card-top'

    const typeSel = document.createElement('select')
    typeSel.className = 'event-type-select annc-cat-select'
    ;['exam', 'event', 'homework'].forEach(t => {
      const opt = document.createElement('option')
      opt.value = t
      opt.textContent = t.toUpperCase()
      if (t === (ev.type || 'exam')) opt.selected = true
      typeSel.appendChild(opt)
    })
    typeSel.addEventListener('change', () => { ev.type = typeSel.value })

    const labelInp = document.createElement('input')
    labelInp.type = 'text'
    labelInp.className = 'exam-label-input'
    labelInp.placeholder = 'e.g. T2 CA · MATH'
    labelInp.value = ev.label
    labelInp.addEventListener('input', () => { ev.label = labelInp.value })

    const dateInp = document.createElement('input')
    dateInp.type = 'date'
    dateInp.className = 'exam-date-input'
    dateInp.value = ev.date
    dateInp.addEventListener('change', () => { ev.date = dateInp.value })

    const timeInp = document.createElement('input')
    timeInp.type = 'time'
    timeInp.className = 'exam-time-input'
    timeInp.value = ev.time || ''
    timeInp.setAttribute('aria-label', 'Start time')
    timeInp.addEventListener('change', () => { ev.time = timeInp.value || null })

    const endTimeInp = document.createElement('input')
    endTimeInp.type = 'time'
    endTimeInp.className = 'exam-time-input'
    endTimeInp.value = ev.endTime || ''
    endTimeInp.title = 'End time (optional)'
    endTimeInp.setAttribute('aria-label', 'End time (optional)')
    endTimeInp.addEventListener('change', () => { ev.endTime = endTimeInp.value || null })

    const delBtn = document.createElement('button')
    delBtn.className = 'btn danger small'
    delBtn.textContent = '✕'
    delBtn.addEventListener('click', () => {
      editingData.exams.splice(i, 1)
      renderEvents()
    })

    topRow.appendChild(typeSel)
    topRow.appendChild(labelInp)
    topRow.appendChild(dateInp)
    topRow.appendChild(timeInp)
    topRow.appendChild(endTimeInp)
    topRow.appendChild(delBtn)
    card.appendChild(topRow)

    const detailsInp = document.createElement('textarea')
    detailsInp.className = 'annc-body-input event-details-input'
    detailsInp.placeholder = 'Details (optional)'
    detailsInp.maxLength = 2000
    detailsInp.rows = 2
    detailsInp.value = ev.details || ''
    detailsInp.addEventListener('input', () => { ev.details = detailsInp.value })
    card.appendChild(detailsInp)

    // ── Auto-remove row ────────────────────────────────────────
    const arRow = document.createElement('div')
    arRow.className = 'event-ar-row'

    const ar = ev.autoRemove || {}
    const arEnabled = ar.enabled === true

    const arSel = document.createElement('select')
    arSel.className = 'annc-cat-select ar-sel'
    arSel.setAttribute('aria-label', 'Auto-remove setting')
    ;[['never', 'NO AUTO-REMOVE'], ['custom', 'AUTO-REMOVE…']].forEach(([val, txt]) => {
      const o = document.createElement('option'); o.value = val; o.textContent = txt
      if ((arEnabled ? 'custom' : 'never') === val) o.selected = true
      arSel.appendChild(o)
    })

    const arOptions = document.createElement('div')
    arOptions.className = 'ar-options' + (arEnabled ? '' : ' hidden')

    const offsetInp = document.createElement('input')
    offsetInp.type = 'number'; offsetInp.className = 'span-input'
    offsetInp.min = 0; offsetInp.max = 10080
    offsetInp.value = Math.abs(ar.offsetMinutes ?? 30)
    offsetInp.setAttribute('aria-label', 'Offset in minutes')

    const unitSpan = document.createElement('span')
    unitSpan.className = 'ar-unit'; unitSpan.textContent = 'min'

    const dirSel = document.createElement('select')
    dirSel.className = 'annc-cat-select'
    dirSel.setAttribute('aria-label', 'Before or after anchor')
    const currentDir = (ar.offsetMinutes ?? -30) < 0 ? 'before' : 'after'
    ;['before', 'after'].forEach(d => {
      const o = document.createElement('option'); o.value = d; o.textContent = d.toUpperCase()
      if (d === currentDir) o.selected = true
      dirSel.appendChild(o)
    })

    const anchorSel = document.createElement('select')
    anchorSel.className = 'annc-cat-select'
    anchorSel.setAttribute('aria-label', 'Anchor to event start or end')
    ;['start', 'end'].forEach(a => {
      const o = document.createElement('option'); o.value = a; o.textContent = a.toUpperCase()
      if ((ar.anchor || 'start') === a) o.selected = true
      anchorSel.appendChild(o)
    })

    function syncAr() {
      if (arSel.value === 'never') {
        ev.autoRemove = null
      } else {
        const offset = Math.min(10080, Math.abs(parseInt(offsetInp.value, 10) || 0))
        ev.autoRemove = {
          enabled: true,
          anchor: anchorSel.value,
          offsetMinutes: dirSel.value === 'before' ? -offset : offset
        }
      }
    }
    arSel.addEventListener('change', () => {
      arOptions.classList.toggle('hidden', arSel.value === 'never')
      syncAr()
    })
    offsetInp.addEventListener('input', syncAr)
    dirSel.addEventListener('change', syncAr)
    anchorSel.addEventListener('change', syncAr)

    arOptions.appendChild(offsetInp)
    arOptions.appendChild(unitSpan)
    arOptions.appendChild(dirSel)
    arOptions.appendChild(anchorSel)
    arRow.appendChild(arSel)
    arRow.appendChild(arOptions)
    card.appendChild(arRow)

    if (ev.announcementId) {
      const linked = document.createElement('span')
      linked.className = 'event-linked-chip'
      linked.textContent = '⟷ LINKED TO ANNOUNCEMENT'
      card.appendChild(linked)
    }

    container.appendChild(card)
  })
}

// ── Save helpers ──────────────────────────────────────────────
// After a successful save the server returns the full saved state
// (including server-assigned id/createdAt/createdBy for announcements).
// We apply that directly so we never need a second GET that could
// race with blob propagation delay and return stale data.
function applySaveResult(result) {
  if (Array.isArray(result.announcements)) {
    serverData = { ...serverData, announcements: result.announcements }
    editingData.announcements = result.announcements
    renderAnnouncements()
  }
  if (Array.isArray(result.exams)) {
    serverData = { ...serverData, exams: result.exams }
    editingData.exams = result.exams
    renderEvents()
  }
  if (Array.isArray(result.overrides)) {
    serverData = { ...serverData, overrides: result.overrides }
    editingData.overrides = result.overrides
    renderOverrides()
  }
  if (typeof result.extendedHours === 'boolean') {
    serverData = { ...serverData, extendedHours: result.extendedHours }
    editingData.extendedHours = result.extendedHours
    renderHoursToggle()
  }
  if (Array.isArray(result.customSubjects)) {
    serverData = { ...serverData, customSubjects: result.customSubjects }
    editingData.customSubjects = result.customSubjects
    renderSubjects()
    renderTimetable()
    renderOverrides()
  }
  renderLastSaved(result)
}

function buildPayload(patch = {}) {
  return {
    timetable:      editingData.timetable,
    exams:          editingData.exams,
    announcements:  editingData.announcements,
    overrides:      editingData.overrides,
    extendedHours:  editingData.extendedHours ?? false,
    customSubjects: editingData.customSubjects ?? [],
    ...patch
  }
}

// ── Save handlers ─────────────────────────────────────────────
async function saveTimetable() {
  const btn    = document.getElementById('saveTimetableBtn')
  const status = document.getElementById('saveTimetableStatus')

  btn.disabled = true
  status.textContent = 'Saving...'
  status.className = 'save-status'
  showSaveBar('saving')

  const payload = buildPayload()

  try {
    const result = await apiFetch('/api/save', { method: 'POST', body: JSON.stringify(payload) })
    serverData = { ...serverData, timetable: deepClone(editingData.timetable) }
    applySaveResult(result)
    status.textContent = 'Saved!'
    status.className = 'save-status ok'
    showSaveBar('saved')
    showToast('Timetable saved ✓', 'success')
  } catch (err) {
    status.textContent = err.message
    status.className = 'save-status err'
    showSaveBar('error')
    showToast('Save failed: ' + err.message, 'error')
  } finally {
    validateAll()
  }
}

async function saveEvents() {
  const btn    = document.getElementById('saveEventsBtn')
  const status = document.getElementById('saveEventsStatus')

  btn.disabled = true
  status.textContent = 'Saving...'
  status.className = 'save-status'
  showSaveBar('saving')

  try {
    const result = await apiFetch('/api/save', {
      method: 'POST',
      body: JSON.stringify(buildPayload({ exams: editingData.exams }))
    })
    applySaveResult(result)
    status.textContent = 'Saved!'
    status.className = 'save-status ok'
    showSaveBar('saved')
    showToast('Events saved ✓', 'success')
  } catch (err) {
    status.textContent = err.message
    status.className = 'save-status err'
    showSaveBar('error')
    showToast('Save failed: ' + err.message, 'error')
  } finally {
    btn.disabled = false
  }
}

// ── Announcements renderer ────────────────────────────────────
function renderAnnouncements() {
  const list = document.getElementById('anncsList')
  if (!list) return
  const anncs = editingData.announcements || []
  list.innerHTML = ''

  if (!anncs.length) {
    const empty = document.createElement('p')
    empty.className = 'anncs-empty'
    empty.textContent = 'No announcements yet. Use the form above to post one.'
    list.appendChild(empty)
    return
  }

  // newest first
  const sorted = [...anncs].sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
  sorted.forEach(annc => {
    const idx = editingData.announcements.indexOf(annc)
    const card = document.createElement('div')
    card.className = 'annc-card'

    const body = document.createElement('div')
    body.className = 'annc-card-body'

    const title = document.createElement('div')
    title.className = 'annc-card-title'
    title.textContent = annc.title

    const meta = document.createElement('div')
    meta.className = 'annc-card-meta'
    const catPill = `<span class="annc-cat-pill ${annc.category}">${annc.category.toUpperCase()}</span>`
    const date = annc.createdAt ? new Date(annc.createdAt).toLocaleString('en-SG') : 'new'
    meta.innerHTML = `${catPill}${date}${annc.createdBy ? ' · ' + annc.createdBy : ''}`

    body.appendChild(title)
    body.appendChild(meta)

    if (annc.body) {
      const text = document.createElement('div')
      text.className = 'annc-card-text'
      text.textContent = annc.body
      body.appendChild(text)
    }

    const delBtn = document.createElement('button')
    delBtn.className = 'btn danger small'
    delBtn.textContent = '✕'
    delBtn.title = 'Delete announcement'
    delBtn.addEventListener('click', async () => {
      editingData.announcements.splice(idx, 1)
      renderAnnouncements()
      await saveAnnouncements()
    })

    card.appendChild(body)
    card.appendChild(delBtn)
    list.appendChild(card)
  })
}

async function saveAnnouncements() {
  showSaveBar('saving')
  try {
    const result = await apiFetch('/api/save', {
      method: 'POST',
      body: JSON.stringify(buildPayload({ announcements: editingData.announcements }))
    })
    applySaveResult(result)
    showSaveBar('saved')
  } catch (err) {
    showSaveBar('error')
    showToast('Save failed: ' + err.message, 'error')
  }
}

// ── Overrides renderer ────────────────────────────────────────
function renderOverrides() {
  const list = document.getElementById('ovrsList')
  if (!list) return
  const ovrs = editingData.overrides || []
  list.innerHTML = ''

  if (!ovrs.length) {
    const empty = document.createElement('p')
    empty.className = 'anncs-empty'
    empty.textContent = 'No overrides. Use the form above to add one.'
    list.appendChild(empty)
    return
  }

  // Upcoming first, then past
  const sorted = [...ovrs].sort((a, b) => a.date.localeCompare(b.date))
  sorted.forEach(ovr => {
    const idx  = editingData.overrides.indexOf(ovr)
    const card = document.createElement('div')
    card.className = 'ovr-card'

    const body = document.createElement('div')
    body.className = 'ovr-card-body'

    const header = document.createElement('div')
    header.className = 'ovr-card-header'
    const typeClass = ovr.type === 'holiday' ? 'holiday' : 'custom'
    const typePill = document.createElement('span')
    typePill.className = `ovr-type-pill ${typeClass}`
    typePill.textContent = ovr.type.toUpperCase()
    const dateSpan = document.createElement('span')
    dateSpan.className = 'ovr-card-date'
    dateSpan.textContent = ovr.date
    const labelSpan = document.createElement('span')
    labelSpan.className = 'ovr-card-label'
    labelSpan.textContent = ovr.label
    header.appendChild(typePill)
    header.appendChild(dateSpan)
    header.appendChild(labelSpan)
    body.appendChild(header)

    // For custom overrides, show an inline block editor
    if (ovr.type === 'custom') {
      const blockList = document.createElement('div')
      blockList.className = 'ovr-block-list'

      const render = () => {
        blockList.innerHTML = ''
        const total = ovr.blocks.reduce((s, b) => s + (b.span || 0), 0)
        const valid = total === 30
        ovr.blocks.forEach((b, bi) => {
          const row = document.createElement('div')
          row.className = 'form-row'

          const sel = document.createElement('select')
          sel.className = 'subj-select'
          getSubjectKeys().forEach(key => {
            const opt = document.createElement('option')
            opt.value = key; opt.textContent = SUBJECT_DISPLAY[key] || key
            if (key === b.style) opt.selected = true
            sel.appendChild(opt)
          })
          sel.addEventListener('change', () => {
            delete b.teacher
            delete b.topOnly
            b.style = sel.value
            b.label = DEFAULT_LABELS[sel.value] || sel.value
          })

          const spanWrap = document.createElement('div')
          spanWrap.className = 'span-wrap'
          spanWrap.innerHTML = '<span class="span-label-txt">SLOTS</span>'
          const spanInp = document.createElement('input')
          spanInp.type = 'number'; spanInp.className = 'span-input'
          spanInp.min = 1; spanInp.max = 30; spanInp.value = b.span
          spanInp.addEventListener('input', () => { b.span = parseInt(spanInp.value) || 0; render() })
          spanWrap.appendChild(spanInp)

          const delBtn = document.createElement('button')
          delBtn.className = 'btn danger small'; delBtn.textContent = '✕'
          delBtn.addEventListener('click', () => { ovr.blocks.splice(bi, 1); render() })

          row.appendChild(sel); row.appendChild(spanWrap); row.appendChild(delBtn)
          blockList.appendChild(row)
        })

        const counter = document.createElement('div')
        counter.className = 'ovr-span-counter' + (valid ? '' : ' invalid')
        counter.textContent = `${total} / 30 slots`
        const addRow = document.createElement('button')
        addRow.className = 'row-add-btn'
        addRow.textContent = '+ add block'
        addRow.addEventListener('click', () => {
          ovr.blocks.push({ label: DEFAULT_LABELS.empty, span: 1, style: 'empty' }); render()
        })
        const saveBtn = document.createElement('button')
        saveBtn.className = 'btn small' + (valid ? '' : ' disabled-look')
        saveBtn.textContent = 'SAVE CHANGES'
        saveBtn.disabled = !valid
        saveBtn.addEventListener('click', async () => { await saveOverrides() })
        blockList.appendChild(counter)
        blockList.appendChild(addRow)
        blockList.appendChild(saveBtn)
      }
      render()
      body.appendChild(blockList)
    }

    const delBtn = document.createElement('button')
    delBtn.className = 'btn danger small'
    delBtn.textContent = '✕'
    delBtn.title = 'Delete override'
    delBtn.addEventListener('click', async () => {
      editingData.overrides.splice(idx, 1)
      renderOverrides()
      await saveOverrides()
    })

    card.appendChild(body)
    card.appendChild(delBtn)
    list.appendChild(card)
  })
}

async function saveOverrides() {
  showSaveBar('saving')
  try {
    const result = await apiFetch('/api/save', {
      method: 'POST',
      body: JSON.stringify(buildPayload({ overrides: editingData.overrides }))
    })
    applySaveResult(result)
    showSaveBar('saved')
  } catch (err) {
    showSaveBar('error')
    showToast('Save failed: ' + err.message, 'error')
  }
}

// ── Extended hours toggle ─────────────────────────────────────
function renderHoursToggle() {
  const short    = document.getElementById('hoursShort')
  const extended = document.getElementById('hoursExtended')
  if (!short || !extended) return
  const isExtended = editingData.extendedHours ?? false
  short.classList.toggle('active', !isExtended)
  extended.classList.toggle('active', isExtended)
}

async function saveExtendedHours(value) {
  editingData.extendedHours = value
  renderHoursToggle()
  showSaveBar('saving')
  try {
    const result = await apiFetch('/api/save', {
      method: 'POST',
      body: JSON.stringify(buildPayload({ extendedHours: value }))
    })
    applySaveResult(result)
    showSaveBar('saved')
    showToast(value ? 'Extended to 5:40 PM ✓' : 'Ends at 3 PM ✓', 'success')
  } catch (err) {
    showSaveBar('error')
    showToast('Save failed: ' + err.message, 'error')
  }
}

// ── Custom Subjects ───────────────────────────────────────────
function rebuildSubjectMaps() {
  SUBJECT_DISPLAY = { ...BUILTIN_SUBJECT_DISPLAY }
  DEFAULT_LABELS  = { ...BUILTIN_DEFAULT_LABELS }
  for (const s of (editingData.customSubjects ?? [])) {
    SUBJECT_DISPLAY[s.key] = `${s.label} (${s.abbrev})`
    DEFAULT_LABELS[s.key]  = s.label
  }
}

function slugify(label) {
  return label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 31) || 'subj'
}

function updateNewSubjPreview() {
  const chip  = document.getElementById('newSubjPreview')
  const color = document.getElementById('newSubjColor').value
  const text  = document.getElementById('newSubjTextColor').value
  const abbrev = document.getElementById('newSubjAbbrev').value || 'PREVIEW'
  const opacity = parseFloat(document.getElementById('newSubjOpacity').value) || 0.18
  const [r, g, b] = [parseInt(color.slice(1,3),16), parseInt(color.slice(3,5),16), parseInt(color.slice(5,7),16)]
  chip.textContent = abbrev
  chip.style.background = `rgba(${r},${g},${b},${opacity})`
  chip.style.color = text
  chip.style.borderLeft = `3px solid ${color}`
}

function renderSubjects() {
  rebuildSubjectMaps()

  const list = document.getElementById('subjList')
  if (!list) return
  list.innerHTML = ''

  const subjects = editingData.customSubjects ?? []
  if (subjects.length === 0) {
    list.innerHTML = '<p style="font-family:\'Space Mono\',monospace;font-size:.65rem;color:rgba(255,255,255,.2);letter-spacing:.1em">No custom subjects yet.</p>'
    return
  }

  subjects.forEach((s, idx) => {
    const row = document.createElement('div')
    row.className = 'subj-row'

    const [r, g, b] = [parseInt(s.color.slice(1,3),16), parseInt(s.color.slice(3,5),16), parseInt(s.color.slice(5,7),16)]
    const chip = document.createElement('span')
    chip.className = 'subj-preview-chip'
    chip.textContent = s.abbrev
    chip.style.background = `rgba(${r},${g},${b},${s.bgOpacity ?? 0.18})`
    chip.style.color = s.textColor
    chip.style.borderLeft = `3px solid ${s.color}`

    const info = document.createElement('span')
    info.className = 'subj-row-info'
    info.textContent = `${s.label}  ·  key: ${s.key}`

    const delBtn = document.createElement('button')
    delBtn.className = 'btn danger small'
    delBtn.textContent = '✕'
    delBtn.addEventListener('click', () => confirmDeleteSubject(s.key))

    row.appendChild(chip)
    row.appendChild(info)
    row.appendChild(delBtn)
    list.appendChild(row)
  })
}

async function saveSubjects() {
  showSaveBar('saving')
  try {
    const result = await apiFetch('/api/save', {
      method: 'POST',
      body: JSON.stringify(buildPayload({ customSubjects: editingData.customSubjects }))
    })
    applySaveResult(result)
    showSaveBar('saved')
    showToast('Subjects saved ✓', 'success')
  } catch (err) {
    showSaveBar('error')
    showToast('Save failed: ' + err.message, 'error')
  }
}

function confirmDeleteSubject(key) {
  const subjects = editingData.customSubjects ?? []
  const s = subjects.find(x => x.key === key)
  if (!s) return

  // Find all usages
  const usages = []
  for (const wk of ['odd', 'even']) {
    ;(editingData.timetable[wk] || []).forEach((day, di) => {
      day.forEach((block, bi) => {
        if (block.style === key) usages.push(`${wk.toUpperCase()} · ${DAY_LABELS[di]} · row ${bi + 1}`)
      })
    })
  }
  ;(editingData.overrides || []).forEach(ovr => {
    ;(ovr.blocks || []).forEach((block, bi) => {
      if (block.style === key) usages.push(`Override ${ovr.date} · row ${bi + 1}`)
    })
  })

  const esc = v => String(v).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]))
  const body = document.getElementById('deleteSubjBody')
  if (usages.length > 0) {
    body.innerHTML = `<strong>${esc(s.label)}</strong> is used in ${usages.length} place(s):<br><br>` +
      usages.map(u => `<span class="subj-usage-item">${esc(u)}</span>`).join('') +
      '<br><br>All these blocks will be reset to <em>empty</em>.'
  } else {
    body.innerHTML = `Delete <strong>${esc(s.label)}</strong>? This cannot be undone.`
  }

  document.getElementById('deleteSubjModal').classList.remove('hidden')

  // Snapshot for rollback
  const snapshot = deepClone(editingData)

  const confirmBtn = document.getElementById('deleteSubjConfirm')
  const cancelBtn  = document.getElementById('deleteSubjCancel')

  const close = () => {
    document.getElementById('deleteSubjModal').classList.add('hidden')
    confirmBtn.replaceWith(confirmBtn.cloneNode(true))
    cancelBtn.replaceWith(cancelBtn.cloneNode(true))
  }

  document.getElementById('deleteSubjCancel').addEventListener('click', close, { once: true })
  document.getElementById('deleteSubjConfirm').addEventListener('click', async () => {
    // Rewrite usages to empty
    for (const wk of ['odd', 'even']) {
      ;(editingData.timetable[wk] || []).forEach(day => {
        day.forEach(block => {
          if (block.style === key) { block.style = 'empty'; block.label = '—' }
        })
      })
    }
    ;(editingData.overrides || []).forEach(ovr => {
      ;(ovr.blocks || []).forEach(block => {
        if (block.style === key) { block.style = 'empty'; block.label = '—' }
      })
    })
    editingData.customSubjects = (editingData.customSubjects ?? []).filter(x => x.key !== key)
    close()

    showSaveBar('saving')
    try {
      const result = await apiFetch('/api/save', { method: 'POST', body: JSON.stringify(buildPayload()) })
      applySaveResult(result)
      renderTimetable()
      renderOverrides()
      showSaveBar('saved')
      showToast(`Deleted "${s.label}" ✓`, 'success')
    } catch (err) {
      // Rollback on failure
      editingData.timetable      = snapshot.timetable
      editingData.overrides      = snapshot.overrides
      editingData.customSubjects = snapshot.customSubjects
      renderSubjects()
      renderTimetable()
      renderOverrides()
      showSaveBar('error')
      showToast('Delete failed — changes rolled back: ' + err.message, 'error')
    }
  }, { once: true })
}

// ── Add-subject form wiring ───────────────────────────────────
document.getElementById('newSubjLabel').addEventListener('input', () => {
  const label = document.getElementById('newSubjLabel').value
  const key   = document.getElementById('newSubjKey')
  if (!key._touched) key.value = slugify(label)
  updateNewSubjPreview()
})
document.getElementById('newSubjKey').addEventListener('input', e => {
  e.target._touched = !!e.target.value
})
;['newSubjAbbrev','newSubjColor','newSubjTextColor','newSubjOpacity'].forEach(id => {
  document.getElementById(id).addEventListener('input', updateNewSubjPreview)
})

document.getElementById('addSubjBtn').addEventListener('click', async () => {
  const label     = document.getElementById('newSubjLabel').value.trim()
  const abbrev    = document.getElementById('newSubjAbbrev').value.trim()
  const color     = document.getElementById('newSubjColor').value
  const textColor = document.getElementById('newSubjTextColor').value
  const bgOpacity = parseFloat(document.getElementById('newSubjOpacity').value)
  let   key       = document.getElementById('newSubjKey').value.trim() || slugify(label)

  if (!label)  { showToast('Label is required', 'error'); return }
  if (!abbrev) { showToast('Short label (abbrev) is required', 'error'); return }
  if (!/^[a-z][a-z0-9_-]{0,30}$/.test(key)) {
    showToast('Key must start with a letter and contain only a-z 0-9 _ -', 'error'); return
  }

  const BUILTIN_KEYS = new Set(Object.keys(BUILTIN_SUBJECT_DISPLAY))
  if (BUILTIN_KEYS.has(key)) { showToast(`"${key}" is a built-in subject key`, 'error'); return }
  if ((editingData.customSubjects ?? []).some(s => s.key === key)) {
    showToast(`Key "${key}" already exists`, 'error'); return
  }

  const newSubj = { key, label, abbrev, color, bgOpacity: isNaN(bgOpacity) ? 0.18 : Math.min(1, Math.max(0, bgOpacity)), textColor }
  editingData.customSubjects = [...(editingData.customSubjects ?? []), newSubj]

  document.getElementById('newSubjLabel').value  = ''
  document.getElementById('newSubjAbbrev').value = ''
  document.getElementById('newSubjKey').value    = ''
  document.getElementById('newSubjKey')._touched = false

  await saveSubjects()
})

// ── Login / Logout ────────────────────────────────────────────
document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault()
  const btn = document.getElementById('loginBtn')
  const err = document.getElementById('loginError')
  btn.disabled = true
  err.textContent = ''

  try {
    const result = await apiFetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({
        username: document.getElementById('loginUser').value,
        password: document.getElementById('loginPass').value
      })
    })
    document.getElementById('adminUser').textContent = result.username
    const data = await apiFetch('/api/admin-data')
    serverData  = data
    editingData = deepClone(data)
    editingData.announcements  = editingData.announcements  ?? []
    editingData.overrides      = editingData.overrides      ?? []
    editingData.extendedHours  = editingData.extendedHours  ?? false
    editingData.customSubjects = editingData.customSubjects ?? []
    renderLastSaved(data)
    hide('loginSection')
    show('dashboard')
    renderSubjects()
    renderTimetable()
    renderEvents()
    renderAnnouncements()
    renderOverrides()
    renderHoursToggle()
  } catch (e) {
    err.textContent = e.message
    btn.disabled = false
  }
})

document.getElementById('logoutBtn').addEventListener('click', async () => {
  await fetch('/api/logout', { method: 'POST' }).catch(() => {})
  hide('dashboard')
  show('loginSection')
  document.getElementById('loginPass').value = ''
})

// ── Tab switching ─────────────────────────────────────────────
document.querySelectorAll('.admin-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'))
    tab.classList.add('active')
    const name = tab.dataset.tab
    document.getElementById('tabTimetable').classList.toggle('hidden', name !== 'timetable')
    document.getElementById('tabEvents').classList.toggle('hidden', name !== 'events')
    document.getElementById('tabAnnouncements').classList.toggle('hidden', name !== 'announcements')
    document.getElementById('tabOverrides').classList.toggle('hidden', name !== 'overrides')
    document.getElementById('tabSubjects').classList.toggle('hidden', name !== 'subjects')
  })
})

// ── Week toggle ────────────────────────────────────────────────
// Scope to [data-week] only — the hours buttons share .week-btn but
// must not interfere with activeWeek or each other's active state.
document.querySelectorAll('.week-btn[data-week]').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.week-btn[data-week]').forEach(b => b.classList.remove('active'))
    btn.classList.add('active')
    activeWeek = btn.dataset.week
    renderTimetable()
    renderHoursToggle()
  })
})

// ── Save buttons ──────────────────────────────────────────────
document.getElementById('saveTimetableBtn').addEventListener('click', saveTimetable)
document.getElementById('saveEventsBtn').addEventListener('click', saveEvents)
document.getElementById('eventAutoRemove').addEventListener('change', () => {
  const isCustom = document.getElementById('eventAutoRemove').value === 'custom'
  document.getElementById('eventArOptions').classList.toggle('hidden', !isCustom)
})

document.getElementById('addEventBtn').addEventListener('click', () => {
  const label   = document.getElementById('eventLabel').value.trim()
  const date    = document.getElementById('eventDate').value
  const time    = document.getElementById('eventTime').value || null
  const endTime = document.getElementById('eventEndTime').value || null
  const type    = document.getElementById('eventType').value
  const details = document.getElementById('eventDetails').value.trim()
  const addToAnnouncement = document.getElementById('eventAddToAnnouncement').checked

  if (!label) { showToast('Label is required', 'error'); return }
  if (!date)  { showToast('Date is required', 'error'); return }

  let autoRemove = null
  if (document.getElementById('eventAutoRemove').value === 'custom') {
    const offset    = Math.min(10080, Math.abs(parseInt(document.getElementById('eventArOffset').value, 10) || 0))
    const direction = document.getElementById('eventArDirection').value
    const anchor    = document.getElementById('eventArAnchor').value
    autoRemove = { enabled: true, anchor, offsetMinutes: direction === 'before' ? -offset : offset }
  }

  const ev = { label, date, time, endTime, type, details, id: '', announcementId: null, autoRemove }
  if (addToAnnouncement) ev.addToAnnouncement = true
  editingData.exams.push(ev)

  document.getElementById('eventLabel').value   = ''
  document.getElementById('eventDate').value    = ''
  document.getElementById('eventTime').value    = ''
  document.getElementById('eventEndTime').value = ''
  document.getElementById('eventDetails').value = ''
  document.getElementById('eventAddToAnnouncement').checked = false
  document.getElementById('eventAutoRemove').value = 'never'
  document.getElementById('eventArOptions').classList.add('hidden')
  renderEvents()
  saveEvents()
})
document.getElementById('hoursShort').addEventListener('click',    () => saveExtendedHours(false))
document.getElementById('hoursExtended').addEventListener('click', () => saveExtendedHours(true))

document.getElementById('addOvrBtn').addEventListener('click', async () => {
  const date  = document.getElementById('ovrDate').value
  const type  = document.getElementById('ovrType').value
  const label = document.getElementById('ovrLabel').value.trim()
  if (!date)  { showToast('Date is required', 'error'); return }
  if (!label) { showToast('Label is required', 'error'); return }
  if (editingData.overrides.some(o => o.date === date)) {
    showToast('An override already exists for that date', 'error'); return
  }
  const ovr = { date, type, label }
  if (type === 'custom') ovr.blocks = [{ label: DEFAULT_LABELS.empty, span: 30, style: 'empty' }]
  editingData.overrides.push(ovr)
  document.getElementById('ovrDate').value  = ''
  document.getElementById('ovrLabel').value = ''
  renderOverrides()
  await saveOverrides()
})

// Toggle date row visibility + auto-check addToCalendar when category changes
const NON_GENERAL_CATS = new Set(['exam', 'event', 'homework'])
document.getElementById('anncCategory').addEventListener('change', () => {
  const cat = document.getElementById('anncCategory').value
  const row = document.getElementById('anncDateRow')
  const isNonGeneral = NON_GENERAL_CATS.has(cat)
  row.classList.toggle('hidden', !isNonGeneral)
  if (isNonGeneral) {
    document.getElementById('anncAddToCalendar').checked = true
  }
})

document.getElementById('addAnncBtn').addEventListener('click', async () => {
  const title    = document.getElementById('anncTitle').value.trim()
  if (!title) { showToast('Title is required', 'error'); return }
  const body     = document.getElementById('anncBody').value.trim()
  const category = document.getElementById('anncCategory').value
  const isNonGeneral = NON_GENERAL_CATS.has(category)
  const eventDate    = isNonGeneral ? document.getElementById('anncEventDate').value || null : null
  const addToCalendar = isNonGeneral && document.getElementById('anncAddToCalendar').checked

  const annc = { title, body, category, eventDate }
  if (addToCalendar) annc.addToCalendar = true

  editingData.announcements.push(annc)
  document.getElementById('anncTitle').value = ''
  document.getElementById('anncBody').value  = ''
  document.getElementById('anncEventDate').value = ''
  document.getElementById('anncDateRow').classList.add('hidden')
  document.getElementById('anncCategory').value = 'general'
  renderAnnouncements()
  await saveAnnouncements()
})

// ── Helpers ───────────────────────────────────────────────────
function show(id) { document.getElementById(id).classList.remove('hidden') }
function hide(id) { document.getElementById(id).classList.add('hidden') }

function deepClone(obj) { return JSON.parse(JSON.stringify(obj)) }

function renderLastSaved(data) {
  const el = document.getElementById('lastSaved')
  if (!el) return
  if (data?.updatedAt && data?.updatedBy) {
    const d = new Date(data.updatedAt)
    el.textContent = `Last saved by ${data.updatedBy} · ${d.toLocaleString('en-SG')}`
  } else {
    el.textContent = 'Using default data — no saves yet.'
  }
}

let _saveBarTimer = null
function showSaveBar(state) {
  const bar  = document.getElementById('saveBar')
  const text = document.getElementById('saveBarText')
  if (!bar) return
  clearTimeout(_saveBarTimer)
  bar.style.display = 'block'
  bar.className = 'save-bar-indicator ' + state
  if (state === 'saving') {
    text.textContent = 'SAVING...'
  } else if (state === 'saved') {
    text.textContent = 'SAVED'
    _saveBarTimer = setTimeout(() => { bar.style.display = 'none' }, 3000)
  } else {
    text.textContent = 'SAVE FAILED'
    _saveBarTimer = setTimeout(() => { bar.style.display = 'none' }, 4000)
  }
}

let toastTimer = null
function showToast(msg, type = '') {
  const el = document.getElementById('toast')
  el.textContent = msg
  el.className = `show ${type}`
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => { el.className = '' }, 3500)
}

// ── Start ─────────────────────────────────────────────────────
init()
