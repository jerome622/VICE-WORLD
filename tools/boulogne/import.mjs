// Import IGN (Licence Ouverte 2.0) vers des secteurs de 500 m.
// node tools/boulogne/import.mjs            échantillon 3 × 3 autour du port + lot représentatif ; reprend où il s'est arrêté
// options : --debit=1.5 (requêtes/s, 2 au plus)
// node tools/boulogne/import.mjs --plan     liste seulement les secteurs des 6 communes (aucune donnée IGN)
// node tools/boulogne/import.mjs --tout     les 314 secteurs des 6 communes (validé par l'utilisateur le 07/12/2026)
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { appendFile, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { createClient } from './telechargement.mjs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const HERE = dirname(fileURLToPath(import.meta.url))
const OUT = resolve(HERE, '../../public/data/boulogne')
const JOURNAL = resolve(HERE, 'journal.jsonl'), STATE = resolve(HERE, 'etat.json')
// Lot représentatif, en cases relatives à la case centrale [est, nord] ; ou point [latitude, longitude] + cases voisines.
const BLOCK = [-1, 0, 1].flatMap((i) => [-1, 0, 1].map((j) => [i, j]))
const LOT = [
  { zone: 'est : vieille ville et Saint-Martin', cells: [[2, -1], [2, 0], [2, 1]] },
  { zone: 'sud : Capécure et Outreau', cells: [[-1, -2], [0, -2], [1, -2]] },
  { zone: 'Le Portel, côte', at: [50.7090, 1.5750], cells: [[0, 0], [1, 0]] },
  { zone: 'Wimereux, front de mer', at: [50.7690, 1.6080], cells: [[0, 0], [1, 0], [0, 1], [1, 1]] },
  { zone: 'Wimille, village et campagne', at: [50.7640, 1.6310], cells: [[0, 0], [1, 0]] },
]
const SIZE = 500
const STEP = 5 // pas du relief en mètres
const COMMUNES = ['62160', '62758', '62643', '62667', '62894', '62893']
const CENTRE = { lat: 50.7262, lon: 1.6030 }

// WGS84 -> Lambert-93 (EPSG:2154), formules IGN de la projection conique conforme.
export function lambert93(lat, lon) {
  const e = 0.0818191910428158, rad = Math.PI / 180
  const iso = (phi) => Math.log(Math.tan(Math.PI / 4 + phi / 2)) - e / 2 * Math.log((1 + e * Math.sin(phi)) / (1 - e * Math.sin(phi)))
  const n = 0.725607765053267, C = 11754255.426096, xs = 700000, ys = 12655612.049876
  const r = C * Math.exp(-n * iso(lat * rad)), g = n * (lon - 3) * rad
  return [xs + r * Math.sin(g), ys - r * Math.cos(g)]
}
const check = lambert93(46.5, 3)
assert.ok(Math.abs(check[0] - 700000) < 0.01 && Math.abs(check[1] - 6600000) < 0.01, 'projection Lambert-93')

const journal = (entry) => appendFile(JOURNAL, JSON.stringify({ date: new Date().toISOString(), ...entry }) + '\n')
const client = createClient({ perSecond: Number(process.argv.find((a) => a.startsWith('--debit='))?.slice(8)) || 1.5, log: (e) => { console.log(e.reason, '-> attente', e.pause, 'ms'); void journal(e) } })
const getJson = async (url) => JSON.parse((await client.get(url)).toString('utf8'))
// écriture puis renommage : une coupure ne laisse jamais un fichier à moitié écrit à sa place
async function save(path, text) {
  await writeFile(`${path}.tmp`, text)
  await rename(`${path}.tmp`, path)
}
const sha = (text) => createHash('sha256').update(text).digest('hex')
const readJson = async (path, fallback) => readFile(path, 'utf8').then(JSON.parse, () => fallback)

export function validate(sector) {
  assert.equal(sector.heights?.length, (sector.size / sector.step + 1) ** 2, 'relief incomplet')
  assert.ok(sector.heights.every((h) => Number.isInteger(h) && h > -100 && h < 2500), 'altitude impossible')
  assert.ok(sector.buildings.every((b) => b.ring.length >= 6 && b.ring.every(Number.isInteger)), 'empreinte invalide')
  assert.ok(sector.roads.every((r) => r.pts.length >= 6 && r.pts.length % 3 === 0 && r.pts.every(Number.isInteger)), 'route invalide')
  assert.ok(Array.isArray(sector.water), 'eau absente')
}

async function communeSectors() {
  const inRing = ([x, y], ring) => ring.reduce((hit, [ax, ay], i) => {
    const [bx, by] = ring[(i + 1) % ring.length]
    return (ay > y) !== (by > y) && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !hit : hit
  }, false)
  const sectors = new Map()
  for (const code of COMMUNES) {
    const feature = await getJson(`https://geo.api.gouv.fr/communes/${code}?format=geojson&geometry=contour&fields=nom,code`)
    const polygons = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates
    for (const [outer] of polygons) {
      const ring = outer.map(([lon, lat]) => lambert93(lat, lon))
      const es = ring.map((p) => p[0]), ns = ring.map((p) => p[1])
      for (let i = Math.floor(Math.min(...es) / SIZE); i <= Math.floor(Math.max(...es) / SIZE); i++) {
        for (let j = Math.floor(Math.min(...ns) / SIZE); j <= Math.floor(Math.max(...ns) / SIZE); j++) {
          // 6 × 6 points sondés + sommets du contour tombant dans la case
          const touches = ring.some(([x, y]) => Math.floor(x / SIZE) === i && Math.floor(y / SIZE) === j)
            || [...Array(36).keys()].some((k) => inRing([(i + (k % 6) / 5) * SIZE, (j + Math.floor(k / 6) / 5) * SIZE], ring))
          if (!touches) continue
          const id = `${i}_${j}`
          if (!sectors.has(id)) sectors.set(id, { id, communes: new Set() })
          sectors.get(id).communes.add(feature.properties.nom)
        }
      }
    }
  }
  return [...sectors.values()]
}

async function wfs(layer, e, n) {
  const features = []
  for (let start = 0; ; start += 5000) {
    const bbox = `${e},${n},${e + SIZE},${n + SIZE},urn:ogc:def:crs:EPSG::2154`
    const page = await getJson(`https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${layer}&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=${bbox}&COUNT=5000&STARTINDEX=${start}`)
    assert.ok(Array.isArray(page.features), 'réponse WFS invalide')
    features.push(...page.features)
    if (page.features.length < 5000) {
      if (page.numberMatched >= 0) assert.equal(features.length, page.numberMatched, `${layer} : réponse incomplète`)
      return features
    }
  }
}

// Grille d'altitudes aux sommets (pas de 5 m), en décimètres ; la ligne 0 est au nord.
async function terrain(e, n) {
  const cells = SIZE / STEP + 1, half = STEP / 2
  const url = `https://data.geopf.fr/wms-r/wms?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS=ELEVATION.ELEVATIONGRIDCOVERAGE.HIGHRES&STYLES=&CRS=EPSG:2154&BBOX=${e - half},${n - half},${e + SIZE + half},${n + SIZE + half}&WIDTH=${cells}&HEIGHT=${cells}&FORMAT=image/x-bil;bits=32`
  const buffer = await client.get(url)
  assert.equal(buffer.byteLength, cells * cells * 4, 'grille d’altitude incomplète')
  const view = new DataView(buffer.buffer, buffer.byteOffset, buffer.byteLength)
  return Array.from({ length: cells * cells }, (_, i) => {
    const h = view.getFloat32(i * 4, true)
    // -99999 = absent (mer) ; entre les deux, le service interpole de fausses valeurs (-70 m, -47500 m…) sur la côte
    return h <= -9.9 ? 0 : Math.round(h * 10)
  })
}

// Découpe d'un anneau par un rectangle (Sutherland-Hodgman) : chaque secteur ne garde que sa part.
export function clipRing(ring, [e0, n0, e1, n1]) {
  let points = ring
  for (const [axis, limit, sign] of [[0, e0, 1], [0, e1, -1], [1, n0, 1], [1, n1, -1]]) {
    const out = []
    points.forEach((a, i) => {
      const b = points[(i + 1) % points.length]
      const ina = (a[axis] - limit) * sign >= 0, inb = (b[axis] - limit) * sign >= 0
      if (ina) out.push(a)
      if (ina !== inb) {
        const t = (limit - a[axis]) / (b[axis] - a[axis])
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
      }
    })
    points = out
    if (!points.length) break
  }
  return points
}

// Eau, plages, rochers et quais d'un secteur : fichier à part, les secteurs déjà validés ne sont pas retéléchargés.
async function importGround(i, j, origin) {
  const e = i * SIZE, n = j * SIZE
  const flat = (points) => points.flatMap(([a, b]) => [dm(a - origin.e), dm(origin.n - b)])
  const clipped = (features) => features.flatMap((f) => polygonsOf(f.geometry).map((rings) => rings.map((r) => clipRing(r.slice(0, -1), [e - 2, n - 2, e + SIZE + 2, n + SIZE + 2])).filter((r) => r.length >= 3).map(flat)).filter((rings) => rings.length))
  const water = await wfs('BDTOPO_V3:surface_hydrographique', e, n)
  const shore = await wfs('BDTOPO_V3:zone_d_estran', e, n)
  const lines = await wfs('BDTOPO_V3:construction_lineaire', e, n)
  return {
    water: clipped(water.filter((f) => Number(f.properties.position_par_rapport_au_sol ?? 0) >= 0)), // pas les eaux souterraines
    sand: clipped(shore.filter((f) => f.properties.nature !== 'Rocher')),
    rock: clipped(shore.filter((f) => f.properties.nature === 'Rocher')),
    quays: lines.filter((f) => f.properties.nature === 'Quai' && f.geometry.type === 'LineString').map((f) => flat(f.geometry.coordinates)),
  }
}

const polygonsOf = (geometry) => geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.type === 'MultiPolygon' ? geometry.coordinates : []
const dm = (v) => Math.round(v * 10)

// Un objet appartient à une seule case : celle de son centre, ou celle de son premier point
// si le tracé ne passe pas dans la case du centre (il ne serait alors reçu par aucune requête).
export function owner(points) {
  const cell = (p) => [Math.floor(p[0] / SIZE), Math.floor(p[1] / SIZE)]
  const centre = cell([0, 1].map((k) => points.reduce((s, p) => s + p[k], 0) / points.length))
  const passes = points.some((p, i) => i > 0 && [...Array(101).keys()].some((t) => {
    const c = cell([0, 1].map((k) => points[i - 1][k] + (p[k] - points[i - 1][k]) * t / 100))
    return c[0] === centre[0] && c[1] === centre[1]
  }))
  return passes ? centre : cell(points[0])
}

async function importSector(i, j, origin) {
    const e = i * SIZE, n = j * SIZE, id = `${i}_${j}`
    // repère du jeu : x vers l'est, z vers le sud, mètres réels
    const x = (v) => dm(v - origin.e), z = (v) => dm(origin.n - v)
    const mine = (points) => {
      const [a, b] = owner(points)
      return a * SIZE === e && b * SIZE === n
    }
    const [buildings, roads, water, heights] = await Promise.all([wfs('BDTOPO_V3:batiment', e, n), wfs('BDTOPO_V3:troncon_de_route', e, n), wfs('BDTOPO_V3:surface_hydrographique', e, n), terrain(e, n)])
    const sector = {
      id, x: x(e), z: z(n + SIZE), size: SIZE * 10, step: STEP * 10, heights,
      buildings: buildings.flatMap((f) => polygonsOf(f.geometry).filter((p) => mine(p[0])).map((p) => ({
        h: f.properties.hauteur ?? (f.properties.nombre_d_etages ? f.properties.nombre_d_etages * 3 : null),
        base: f.properties.altitude_minimale_sol ?? null,
        ring: p[0].slice(0, -1).flatMap(([a, b]) => [x(a), z(b)]),
      }))),
      roads: roads.filter((f) => f.geometry.type === 'LineString' && mine(f.geometry.coordinates)).map((f) => ({
        w: f.properties.largeur_de_chaussee ?? 4,
        kind: f.properties.nature,
        oneway: f.properties.sens_de_circulation === 'Sens direct' ? 1 : f.properties.sens_de_circulation === 'Sens inverse' ? -1 : 0,
        level: Number(f.properties.position_par_rapport_au_sol) || 0,
        pts: f.geometry.coordinates.flatMap(([a, b, alt]) => [x(a), dm(alt > -100 ? alt : 0), z(b)]),
      })),
      water: water.flatMap((f) => polygonsOf(f.geometry).filter((p) => mine(p[0])).map((p) => p[0].slice(0, -1).flatMap(([a, b]) => [x(a), z(b)]))),
    }
    validate(sector)
    return sector
}

const entryOf = (sector, text) => ({ id: sector.id, x: sector.x / 10, z: sector.z / 10, bytes: Buffer.byteLength(text), buildings: sector.buildings.length, withHeight: sector.buildings.filter((b) => b.h).length, roads: sector.roads.length })

async function main() {
  await mkdir(OUT, { recursive: true })
  if (process.argv.includes('--plan')) {
    const all = await communeSectors()
    console.log(`${all.length} secteurs de ${SIZE} m couvrent les 6 communes`)
    await save(resolve(OUT, 'plan.json'), JSON.stringify(all.map((s) => ({ id: s.id, communes: [...s.communes] }))))
    return
  }
  const cellOf = ([lat, lon]) => lambert93(lat, lon).map((v) => Math.floor(v / SIZE))
  const [ci, cj] = cellOf([CENTRE.lat, CENTRE.lon])
  const origin = { e: (ci + 0.5) * SIZE, n: (cj + 0.5) * SIZE }
  const wanted = [{ zone: 'port (prototype)', cells: BLOCK }, ...LOT].flatMap(({ zone, at, cells }) => {
    const [bi, bj] = at ? cellOf(at) : [ci, cj]
    return cells.map(([di, dj]) => ({ zone, i: bi + di, j: bj + dj }))
  })
  if (process.argv.includes('--tout')) {
    for (const { id, communes } of await readJson(resolve(OUT, 'plan.json'), [])) {
      const [i, j] = id.split('_').map(Number)
      wanted.push({ zone: communes.join(', '), i, j })
    }
  }
  // --extra=i_j,i_j : secteurs hors des 6 communes, nécessaires aux voies ferrées qui en sortent (Pont-de-Briques, sud d'Outreau…)
  for (const a of process.argv.filter((a) => a.startsWith('--extra='))) for (const id of a.slice(8).split(',')) { const [i, j] = id.split('_').map(Number); wanted.push({ zone: 'extension ferroviaire (hors des 6 communes)', i, j }) }
  const state = await readJson(STATE, {})
  const tiles = new Map(), failed = []
  let kept = 0, imported = 0
  const writeManifest = () => save(resolve(OUT, 'manifest.json'), JSON.stringify({
    name: 'Boulogne-sur-Mer et communes voisines', source: 'IGN BD TOPO® et RGE ALTI® (service Géoplateforme)', license: 'Licence Ouverte 2.0 (Etalab)',
    fetched: new Date().toISOString().slice(0, 10), crs: 'EPSG:2154', origin, size: SIZE, tiles: [...tiles.values()],
  }, null, 2))
  const started = Date.now()
  for (const { zone, i, j } of wanted) {
    const id = `${i}_${j}`
    if (tiles.has(id)) continue
    const path = resolve(OUT, `${id}.json`)
    const old = await readFile(path, 'utf8').catch(() => null)
    if (old !== null) {
      try {
        const sector = JSON.parse(old)
        validate(sector)
        assert.ok(!state[id] || state[id].sha === sha(old), 'empreinte différente de celle enregistrée')
        if (!state[id]) { state[id] = { sha: sha(old), zone }; await save(STATE, JSON.stringify(state, null, 1)); await journal({ event: 'adopté', id }) }
        tiles.set(id, { ...entryOf(sector, old), zone })
        kept++
        continue
      } catch (error) { await journal({ event: 'fichier refusé, nouvel import', id, reason: error.message }) }
    }
    try {
      const sector = await importSector(i, j, origin)
      const text = JSON.stringify(sector)
      await save(path, text)
      state[id] = { sha: sha(text), zone }
      await save(STATE, JSON.stringify(state, null, 1))
      tiles.set(id, { ...entryOf(sector, text), zone })
      await writeManifest()
      await journal({ event: 'réussi', id, zone, bytes: text.length })
      imported++
      console.log('réussi', id, zone, sector.buildings.length, 'bâtiments')
    } catch (error) {
      failed.push(id)
      await journal({ event: 'échec', id, zone, reason: error.message })
      console.log('échec', id, error.message)
    }
  }
  await writeManifest()
  let ground = 0
  for (const id of tiles.keys()) {
    const path = resolve(OUT, `${id}.eau.json`), key = `${id}.eau`
    const old = await readFile(path, 'utf8').catch(() => null)
    if (old !== null && state[key]?.sha === sha(old)) continue
    try {
      const text = JSON.stringify(await importGround(...id.split('_').map(Number), origin))
      await save(path, text)
      state[key] = { sha: sha(text) }
      await save(STATE, JSON.stringify(state, null, 1))
      await journal({ event: 'réussi', id: key, bytes: text.length })
      ground++
      console.log('eau', id)
    } catch (error) {
      failed.push(key)
      await journal({ event: 'échec', id: key, reason: error.message })
      console.log('échec', key, error.message)
    }
  }
  await save(resolve(OUT, 'README.md'), `# Boulogne-sur-Mer, données\n\nIGN, BD TOPO® et RGE ALTI®, Licence Ouverte 2.0 : https://github.com/etalab/licence-ouverte/blob/master/LO.md\nRécupéré le ${new Date().toISOString().slice(0, 10)}. Aucune donnée OpenStreetMap dans ce dossier.\nContours communaux (plan.json) : geo.api.gouv.fr. Détails : docs/BOULOGNE.md.\n`)
  const summary = { event: 'fin', importés: imported, déjàValidés: kept, solsImportés: ground, échecs: failed, requêtes: client.stats.requests, essaisEnPlus: client.stats.retries, octetsReçus: client.stats.bytes, secondes: Math.round((Date.now() - started) / 1000) }
  await journal(summary)
  console.log(summary)
  if (failed.length) process.exitCode = 1 // relancer la commande reprend uniquement les échecs
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main()
