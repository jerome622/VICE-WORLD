import { readFileSync } from 'node:fs'
globalThis.location = { search: process.argv[2] ?? '' }
const { createMonuments } = await import('../../../../src/boulogne/monuments.ts')
const data = JSON.parse(readFileSync('F:/VICE-WORLD/public/data/boulogne/monuments.json', 'utf8'))
try { const m = createMonuments(data); console.log('OK', Object.keys(m), m.obstacles?.length) } catch (e) { console.log('ERREUR', String(e).slice(0, 300)) }
