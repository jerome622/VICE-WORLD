// node tools/boulogne/horizon.mjs — relief IGN grossier (pas de 50 m) autour de la carte : sans lui, la mer remplit tout.
import { readFileSync, writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

const OUT = 'public/data/boulogne'
const { origin, size, tiles } = JSON.parse(readFileSync(`${OUT}/manifest.json`, 'utf8'))
const STEP = 50, MARGIN = 3000
const x0 = Math.min(...tiles.map((t) => t.x)) - MARGIN, x1 = Math.max(...tiles.map((t) => t.x)) + size + MARGIN
const z0 = Math.min(...tiles.map((t) => t.z)) - MARGIN, z1 = Math.max(...tiles.map((t) => t.z)) + size + MARGIN
const cols = (x1 - x0) / STEP + 1, rows = (z1 - z0) / STEP + 1, half = STEP / 2
const url = `https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&CRS=EPSG:2154&BBOX=${origin.e + x0 - half},${origin.n - z1 - half},${origin.e + x1 + half},${origin.n - z0 + half}&WIDTH=${cols}&HEIGHT=${rows}&FORMAT=image/x-bil;bits=32`
const response = await fetch(url, { signal: AbortSignal.timeout(60000) })
const buffer = await response.arrayBuffer()
assert.equal(buffer.byteLength, cols * rows * 4, `grille incomplète (${response.status})`)
const view = new DataView(buffer)
// ligne 0 au nord (z minimal) ; -99999 et valeurs interpolées de côte = mer, notée 0 ; en décimètres
const heights = Array.from({ length: cols * rows }, (_, i) => { const h = view.getFloat32(i * 4, true); return h <= -9.9 ? 0 : Math.round(h * 10) })
assert.ok(heights.every((h) => h < 3000), 'altitude aberrante')
writeFileSync(`${OUT}/horizon.json`, JSON.stringify({ x: x0, z: z0, step: STEP, cols, rows, heights }))
console.log(cols, rows, 'max', heights.reduce((a, b) => Math.max(a, b)) / 10, 'mer', (heights.filter((h) => h <= 0).length / heights.length * 100).toFixed(0), '%')
