import { readFileSync } from 'node:fs'

const source = new URL('../../schedules/2027-s3-03-term1.json', import.meta.url)
export const SEED = JSON.parse(readFileSync(source, 'utf8'))
