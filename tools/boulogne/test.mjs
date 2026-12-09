// node tools/boulogne/test.mjs — contrôle l'échantillon importé (données et GPS).
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { buildGraph, heightAt, largestComponent, route } from '../../src/boulogne/data.ts'

const read = async (name) => JSON.parse(await readFile(new URL(`../../public/data/boulogne/${name}.json`, import.meta.url), 'utf8'))
const manifest = await read('manifest')
const sectors = await Promise.all(manifest.tiles.map((t) => read(t.id)))

// liste complète, sans doublon, et fichiers identiques à ceux validés à l'import
const ids = manifest.tiles.map((t) => t.id)
const plan = (await read('plan')).map((s) => s.id)
const state = JSON.parse(await readFile(new URL('./etat.json', import.meta.url), 'utf8'))
const altered = []
for (const id of ids) for (const name of [id, `${id}.eau`]) {
  const text = await readFile(new URL(`../../public/data/boulogne/${name}.json`, import.meta.url), 'utf8')
  if (state[name]?.sha !== createHash('sha256').update(text).digest('hex')) altered.push(name)
}
const complet = { prevus: plan.length, presents: ids.length, manquants: plan.filter((id) => !ids.includes(id)), enDouble: ids.length - new Set(ids).size, fichiersAlteres: altered }
console.log(complet)
assert.ok(!complet.manquants.length && !complet.enDouble && !altered.length, 'carte incomplète ou fichier altéré')
for (const s of sectors) {
  assert.equal(s.heights.length, (s.size / s.step + 1) ** 2, `relief ${s.id}`)
  assert.ok(s.heights.every((h) => h > -100 && h < 2500), `altitudes ${s.id}`)
  assert.ok(s.buildings.every((b) => b.ring.length >= 6), `empreintes ${s.id}`)
}
// bords de secteurs voisins : mêmes altitudes, donc pas de marche
let worst = 0
for (const a of sectors) for (const b of sectors) {
  if (b.x !== a.x + a.size || b.z !== a.z) continue
  for (let z = a.z; z <= a.z + a.size; z += a.step) worst = Math.max(worst, Math.abs(heightAt(a, b.x / 10, z / 10) - heightAt(b, b.x / 10, z / 10)))
}
// voisins nord-sud, comptage des paires et des doublons
for (const a of sectors) for (const b of sectors) {
  if (b.z !== a.z + a.size || b.x !== a.x) continue
  for (let x = a.x; x <= a.x + a.size; x += a.step) worst = Math.max(worst, Math.abs(heightAt(a, x / 10, b.z / 10) - heightAt(b, x / 10, b.z / 10)))
}
const pairs = sectors.flatMap((a) => sectors.filter((b) => (b.x === a.x + a.size && b.z === a.z) || (b.z === a.z + a.size && b.x === a.x)).map((b) => [a, b]))
const doubles = (list) => list.length - new Set(list).size
const doublons = { batiments: doubles(sectors.flatMap((s) => s.buildings.map((b) => b.ring.join()))), routes: doubles(sectors.flatMap((s) => s.roads.map((r) => r.pts.join()))) }
const buildings = sectors.flatMap((s) => s.buildings)
// le lot forme plusieurs îlots séparés : le réseau se contrôle îlot par îlot
const touching = (a, b) => (Math.abs(a.x - b.x) === a.size && a.z === b.z) || (Math.abs(a.z - b.z) === a.size && a.x === b.x)
const groups = []
for (const s of sectors) {
  const near = groups.filter((g) => g.some((o) => touching(o, s)))
  for (const g of near) groups.splice(groups.indexOf(g), 1)
  groups.push([s, ...near.flat()])
}
groups.sort((a, b) => b.length - a.length)
const networks = groups.map((g) => { const nodes = buildGraph(g); return { nodes, part: largestComponent(nodes), secteurs: g.length } })
const { nodes, part } = networks[0]
// certaines poches à sens unique ne sortent que par des rues hors de l'échantillon : on essaie plusieurs départs
const byX = [...part].sort((a, b) => nodes[a].x - nodes[b].x)
let found = null, tries = 0
for (const from of byX.filter((_, i) => i % 40 === 0)) {
  tries++
  for (const to of byX.slice(-60).reverse().filter((_, i) => i % 10 === 0)) if ((found = route(nodes, from, to))) break
  if (found) break
}
const heights = sectors.flatMap((s) => s.heights)
console.log({
  secteurs: sectors.length, bordsVoisins: pairs.length, doublons,
  batiments: buildings.length, avecHauteur: buildings.filter((b) => b.h).length,
  altitudeMin: heights.reduce((a, b) => Math.min(a, b)) / 10, altitudeMax: heights.reduce((a, b) => Math.max(a, b)) / 10, ecartAuxBords: +worst.toFixed(2),
  reseauParIlot: networks.map((n) => `${n.secteurs} secteurs : ${(n.part.length / n.nodes.length * 100).toFixed(1)} % de ${n.nodes.length} nœuds reliés`),
  trajetOuestEst: found ? `${Math.round(found.length)} m` : 'aucun', departsEssayes: tries,
})
assert.ok(worst < 0.5, 'marche entre secteurs')
assert.deepEqual(doublons, { batiments: 0, routes: 0 }, 'objets en double')
assert.ok(part.length / nodes.length > 0.9, 'réseau routier morcelé')
assert.ok(found && found.length > 900, 'pas de trajet à travers les secteurs')

// eau, sable et rocher : le long d'un bord commun, les deux secteurs doivent dire la même chose
const grounds = new Map(await Promise.all(sectors.map(async (s) => [s.id, await read(`${s.id}.eau`)])))
const covers = (polygons, x, z) => polygons.some((rings) => rings.reduce((hit, r) => {
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) if ((r[i + 1] > z) !== (r[j + 1] > z) && x < (r[j] - r[i]) * (z - r[i + 1]) / (r[j + 1] - r[i + 1]) + r[i]) hit = !hit
  return hit
}, false))
let edgePoints = 0, wet = 0, mismatch = 0
for (const [a, b] of pairs) for (let k = 5; k < a.size; k += 10) {
  const [x, z] = b.x === a.x ? [a.x + k, b.z] : [b.x, a.z + k]
  for (const layer of ['water', 'sand', 'rock']) {
    const one = covers(grounds.get(a.id)[layer], x, z), two = covers(grounds.get(b.id)[layer], x, z)
    edgePoints++
    if (one || two) wet++
    // désaccord réel seulement s'il persiste à 30 cm dans les deux directions (sinon un contour passe pile dessus)
    const differs = (dx, dz) => covers(grounds.get(a.id)[layer], x + dx, z + dz) !== covers(grounds.get(b.id)[layer], x + dx, z + dz)
    if (one !== two && (differs(-3, 0) || differs(3, 0)) && (differs(0, -3) || differs(0, 3))) mismatch++
  }
}
const surfaces = [...grounds.values()]
console.log({ polygones: { eau: surfaces.reduce((n, g) => n + g.water.length, 0), sable: surfaces.reduce((n, g) => n + g.sand.length, 0), rocher: surfaces.reduce((n, g) => n + g.rock.length, 0), quais: surfaces.reduce((n, g) => n + g.quays.length, 0) }, pointsDeBordTestes: edgePoints, dontEauSableRocher: wet, desaccords: mismatch })
assert.equal(mismatch, 0, 'eau ou plage coupée entre deux secteurs')
console.log('prototype Boulogne : OK')
