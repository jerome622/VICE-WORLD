// node tools/boulogne/lot-donnees.mjs — attributs IGN, végétation, parkings (314 secteurs) et OpenStreetMap.
// Reprenable : ce qui existe déjà n'est pas retéléchargé. Environ une requête par seconde.
import { execFileSync } from 'node:child_process'
import { access, mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const path = (n) => fileURLToPath(new URL(`../../public/data/boulogne/${n}.json`, import.meta.url))
const exists = (p) => access(p).then(() => true, () => false)
const save = async (file, value) => { await writeFile(`${file}.tmp`, JSON.stringify(value)); await rename(`${file}.tmp`, file) }
const manifest = JSON.parse(await readFile(path('manifest'), 'utf8'))
const { e, n } = manifest.origin

// WGS84 → Lambert 93 (formules IGN), puis repère local : x vers l'est, z vers le sud, en mètres
function local(lat, lon) {
  const k = 0.7256077650532670, C = 11754255.426096, XS = 700000, YS = 12655612.049876, E = 0.0818191910428158
  const phi = lat * Math.PI / 180
  const iso = Math.atanh(Math.sin(phi)) - E * Math.atanh(E * Math.sin(phi))
  const r = C * Math.exp(-k * iso), g = k * (lon - 3) * Math.PI / 180
  return [Math.round((XS + r * Math.sin(g) - e) * 10) / 10, Math.round((n - (YS - r * Math.cos(g))) * 10) / 10]
}

const raw = fileURLToPath(new URL('./osm-brut.json', import.meta.url))
if (!await exists(raw)) {
  const box = '50.670,1.530,50.800,1.690'
  const query = `[out:json][timeout:180];(
    node["highway"~"^(street_lamp|crossing|traffic_signals|stop|give_way|bus_stop)$"](${box});
    node["amenity"](${box}); way["amenity"](${box});
    node["shop"](${box}); way["shop"](${box});
    node["barrier"](${box}); way["barrier"](${box});
    node["natural"="tree"](${box}); way["natural"="tree_row"](${box});
    node["historic"](${box}); way["historic"](${box});
    node["man_made"~"^(lighthouse|crane|breakwater|pier|flagpole|water_tower)$"](${box}); way["man_made"~"^(breakwater|pier)$"](${box});
    node["tourism"](${box}); way["building"]["name"](${box});
    way["highway"]["name"](${box});
  );out body geom;`
  // serveurs publics parfois surchargés : on réessaie, en alternant avec un miroir
  const servers = ['https://overpass-api.de/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter', 'https://overpass.kumi.systems/api/interpreter']
  let data
  for (let i = 0; i < 12 && !data; i++) {
    if (i) await new Promise((r) => setTimeout(r, 20000))
    const response = await fetch(servers[i % 3], { method: 'POST', headers: { 'User-Agent': 'vice-world-import', 'Content-Type': 'application/x-www-form-urlencoded' }, body: `data=${encodeURIComponent(query)}`, signal: AbortSignal.timeout(200000) }).catch(() => undefined)
    // certains miroirs répondent « 200 » avec une page d'erreur : seul du JSON complet est accepté
    data = response?.ok ? await response.json().catch(() => undefined) : undefined
    if (data?.remark) data = undefined
    console.log('OpenStreetMap, essai', i + 1, response?.status ?? 'sans réponse', data ? 'reçu' : 'refusé')
  }
  if (!data) throw new Error('OpenStreetMap indisponible')
  await save(raw, data)
}
const osm = JSON.parse(await readFile(raw, 'utf8')).elements

const tiles = new Map(manifest.tiles.map((t) => [t.id, { points: [], lines: [] }]))
const at = (x, z) => tiles.get(`${Math.floor((x + e) / 500)}_${Math.floor((n - z) / 500)}`)
const KEEP = ['highway', 'amenity', 'shop', 'barrier', 'natural', 'historic', 'man_made', 'tourism', 'name', 'crossing', 'building']
for (const el of osm) {
  const tags = Object.fromEntries(KEEP.filter((k) => el.tags?.[k]).map((k) => [k, el.tags[k]]))
  if (el.type === 'node') { const [x, z] = local(el.lat, el.lon); at(x, z)?.points.push({ x, z, ...tags }); continue }
  const pts = (el.geometry ?? []).map((p) => local(p.lat, p.lon))
  if (!pts.length) continue
  // surfaces (commerce, équipement, monument) : un point au centre ; lignes : découpées par secteur
  if (tags.shop || tags.amenity || tags.historic || tags.building) {
    const x = pts.reduce((s, p) => s + p[0], 0) / pts.length, z = pts.reduce((s, p) => s + p[1], 0) / pts.length
    at(x, z)?.points.push({ x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, ...tags })
  }
  if (tags.barrier || tags.highway || tags.man_made || tags.natural) {
    const parts = new Map()
    for (let i = 1; i < pts.length; i++) {
      const tile = at((pts[i - 1][0] + pts[i][0]) / 2, (pts[i - 1][1] + pts[i][1]) / 2)
      if (!tile) continue
      if (!parts.has(tile)) parts.set(tile, [])
      parts.get(tile).push([...pts[i - 1], ...pts[i]])
    }
    for (const [tile, segments] of parts) tile.lines.push({ ...tags, segments })
  }
}
for (const [id, data] of tiles) await save(path(`${id}.osm`), data)
console.log('OpenStreetMap :', osm.length, 'éléments répartis sur', tiles.size, 'secteurs')

const problems = []
let done = 0
for (const tile of manifest.tiles) {
  for (const [script, suffix] of [['attributs', 'bati'], ['decor', 'decor']]) {
    if (await exists(path(`${tile.id}.${suffix}`))) continue
    try { execFileSync(process.execPath, [fileURLToPath(new URL(`./${script}.mjs`, import.meta.url)), tile.id], { stdio: 'pipe', timeout: 120000 }) }
    catch (error) { problems.push(`${tile.id} ${suffix} : ${String(error.stderr ?? error.message).split('\n').find((l) => /rror/.test(l)) ?? 'échec'}`) }
    await new Promise((r) => setTimeout(r, 600))
  }
  if (++done % 20 === 0) console.log(done, '/', manifest.tiles.length, 'secteurs,', problems.length, 'problèmes')
}
console.log('terminé,', problems.length, 'problèmes')
for (const p of problems) console.log(p)
