import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn, execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { once } from 'node:events'
import { mkdtemp, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'
import bcrypt from 'bcryptjs'
import { SEED } from '../api/_lib/seed.js'

test('Term 1 import previews, saves once, preserves other records and rejects conflicts', async t => {
  const dir = await mkdtemp(join(tmpdir(), 's303-'))
  const path = join(dir, 'data.json')
  const token = randomUUID()
  const current = {
    timetable: { odd: SEED.timetable.even, even: SEED.timetable.odd },
    extendedHours: false,
    exams: [{ id: 'keep', label: 'Test event', date: '2027-02-01', type: 'event' }],
    announcements: [], customSubjects: [],
    overrides: [{ type: 'holiday', date: '2027-03-01', label: 'Test override' }],
  }
  await writeFile(path, JSON.stringify(current))
  const server = spawn(process.execPath, ['server.js'], {
    env: { ...process.env, DATA_PATH: path, PORT: '0',
      API_TOKENS_JSON: JSON.stringify([{ name: 'local-test', tokenHash: await bcrypt.hash(token, 4) }]) },
  })
  t.after(async () => {
    server.kill()
    await rm(dir, { recursive: true, force: true })
  })
  const [chunk] = await once(server.stdout, 'data')
  const url = 'http://127.0.0.1:' + chunk.toString().match(/port (\d+)/)[1]
  const read = () => fetch(url + '/api/data').then(r => r.json())
  const run = (...args) => promisify(execFile)(process.execPath, ['scripts/push-term1.js', ...args], {
    env: { TIMETABLE_API_URL: url, TIMETABLE_API_TOKEN: token },
  })
  await run()
  assert.equal((await read()).extendedHours, false)
  await run('--apply')
  const saved = await read()
  assert.deepEqual(saved.timetable, SEED.timetable)
  assert.equal(saved.extendedHours, true)
  assert.equal(saved.exams[0].id, 'keep')
  assert.deepEqual(saved.overrides, [...SEED.overrides, ...current.overrides])
  assert.deepEqual(saved.customSubjects, SEED.customSubjects)
  assert.deepEqual(saved.announcements.map(a => a.id), SEED.announcements.map(a => a.id))
  assert.equal(saved.updatedBy, 'agent:local-test')
  await run('--apply')
  assert.deepEqual(await read(), saved)
  saved.overrides[0].label = 'Updated by admin'
  await writeFile(path, JSON.stringify(saved))
  await assert.rejects(run('--apply'), /conflicting overrides entry/)
  assert.deepEqual(await read(), saved)
})
