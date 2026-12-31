// Keep file:// and first paint independent of network requests and module loading.
import { readFileSync, writeFileSync } from 'node:fs'

const read = path => readFileSync(new URL(path, import.meta.url), 'utf8').trim()
const calendar = read('../lib/week.js').replace(/^export /gm, '')
const data = read('../schedules/2027-s3-03-term1.json')
const file = new URL('../script.js', import.meta.url)
const source = readFileSync(file, 'utf8')
const section = /(\/\/ BEGIN generated fallback\n)[\s\S]*?(\/\/ END generated fallback)/
if (!section.test(source)) throw new Error('Missing fallback markers in script.js')
const result = source.replace(section,
  (_, start, end) => `${start}${calendar}\n\nconst FALLBACK = ${data}\n${end}`)
if (process.argv.includes('--check')) {
  if (result !== source) throw new Error('Run node scripts/sync-fallback.js')
} else {
  writeFileSync(file, result)
}
