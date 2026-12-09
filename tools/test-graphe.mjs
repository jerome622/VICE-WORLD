// node tools/test-graphe.mjs — le graphe routier se raccorde : au moins 97 % des nœuds dans la plus grande composante.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buildGraph, largestComponent } from '../src/boulogne/data.ts'

const dir = new URL('../public/data/boulogne/', import.meta.url)
const manifest = JSON.parse(readFileSync(new URL('manifest.json', dir), 'utf8'))
const sectors = manifest.tiles.map((t) => JSON.parse(readFileSync(new URL(`${t.id}.json`, dir), 'utf8')))
const nodes = buildGraph(sectors)
const share = largestComponent(nodes).length / nodes.length
console.log(`${nodes.length} nœuds, ${(share * 100).toFixed(2)} % dans la plus grande composante`)
assert.ok(share >= 0.97, 'trop de nœuds routiers isolés')
