// node tools/boulogne/test-telechargement.mjs — sans réseau : faux serveur et fausse horloge.
import assert from 'node:assert/strict'
import { createClient } from './telechargement.mjs'

let clock = 0
const waits = [], starts = []
const wait = async (ms) => { waits.push(ms); clock += ms }
const reply = (status, headers = {}) => ({ status, ok: status === 200, headers: new Headers(headers), arrayBuffer: async () => new ArrayBuffer(4) })
const server = (...answers) => async () => { starts.push(clock); const a = answers.shift(); if (a instanceof Error) throw a; return a }
const client = (fetcher, more = {}) => createClient({ fetcher, wait, now: () => clock, ...more })

await client(server(reply(429, { 'retry-after': '30' }), reply(200))).get('x')
assert.ok(waits.includes(30000), 'Retry-After respecté')
waits.length = 0
await client(server(reply(503), new Error('coupure'), reply(500), reply(200))).get('x')
assert.deepEqual(waits.filter((w) => w >= 2000), [2000, 4000, 8000], 'délais progressifs')
await assert.rejects(client(server(reply(404))).get('x'), /404 après 1 essai/)
await assert.rejects(client(server(reply(500), reply(500)), { tries: 2 }).get('x'), /après 2 essai/)
starts.length = 0
const fast = client(server(reply(200), reply(200), reply(200)), { perSecond: 99 })
await Promise.all([fast.get('a'), fast.get('b'), fast.get('c')])
assert.ok(starts[1] - starts[0] >= 500 && starts[2] - starts[1] >= 500, 'plafond de 2 requêtes par seconde')
console.log('téléchargement : OK')
