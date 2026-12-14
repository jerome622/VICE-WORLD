// node tools/boulogne/rails-actuel.mjs — rails-osm.json (OpenStreetMap, ODbL) + docs/rails-elements.csv → public/data/boulogne/rails-actuel.json
// Réseau ACTUEL seulement : voies railway=rail. Exclus : voies désaffectées/abandonnées, et voies classées « Information contradictoire » ou « À vérifier » dans le tableau.
// Mètres du jeu : x = est, z = sud. Aucune altitude ici : le jeu pose les rails sur le relief (ponts : interpolation entre les deux culées).
import { readFile, writeFile } from 'node:fs/promises'
const O = { e: 601250, n: 7070750 }
function l93(lat, lon) {
  const a = 6378137, e = Math.sqrt(0.00669438002290), f = Math.PI / 180
  const phi = lat * f, lam = lon * f, l0 = 3 * f, p0 = 46.5 * f, p1 = 44 * f, p2 = 49 * f
  const m = (p) => Math.cos(p) / Math.sqrt(1 - e * e * Math.sin(p) ** 2)
  const t = (p) => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2)
  const n = (Math.log(m(p1)) - Math.log(m(p2))) / (Math.log(t(p1)) - Math.log(t(p2)))
  const F = m(p1) / (n * t(p1) ** n), r0 = a * F * t(p0) ** n, r = a * F * t(phi) ** n, th = n * (lam - l0)
  return [700000 + r * Math.sin(th), 6600000 + r0 - r * Math.cos(th)]
}
const g = (p) => { const [e, n] = l93(p.lat, p.lon); return [Math.round((e - O.e) * 100) / 100, Math.round((O.n - n) * 100) / 100] }
const osm = JSON.parse(await readFile(new URL('./rails-osm.json', import.meta.url), 'utf8'))
const csv = (await readFile(new URL('../../docs/rails-elements.csv', import.meta.url), 'utf8')).replace(/^﻿/, '').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split(';').map((c) => c.replace(/^"|"$/g, '')))
const exclus = new Set(csv.filter((r) => r[0] === 'voie' && /contradictoire|vérifier/i.test(r[7])).map((r) => r[1]))
const X = { min: -3250, max: 6250 }, Z = { min: -9250, max: 5250 }
const dedans = (p) => p[0] >= X.min && p[0] <= X.max && p[1] >= Z.min && p[1] <= Z.max
const voies = [], ecartes = { desaffectee: 0, incertaine: 0, hors: 0 }
for (const w of osm.elements.filter((e) => e.type === 'way')) {
  const t = w.tags
  if (t.railway !== 'rail') { if (t.railway !== 'platform') ecartes.desaffectee++; continue }
  if (exclus.has(String(w.id))) { ecartes.incertaine++; continue }
  const pts = w.geometry.map(g)
  if (!pts.some(dedans)) { ecartes.hors++; continue }
  voies.push({ id: w.id, t: t.service || 'main', b: t.bridge ? 1 : 0, tn: t.tunnel ? 1 : 0, e: t.electrified === 'contact_line' || t.electrified === 'yes' ? 1 : 0, ns: w.nodes, pts: pts.flat() })
}
const noeuds = new Map(osm.elements.filter((e) => e.type === 'node').map((n) => [n.id, n]))
const pts = (type) => osm.elements.filter((e) => e.type === 'node' && e.tags?.railway === type).map((n) => ({ id: n.id, p: g(n) })).filter((n) => dedans(n.p))
const aig = pts('switch').map((n) => ({ id: n.id, x: n.p[0], z: n.p[1] }))
const heur = pts('buffer_stop').map((n) => ({ id: n.id, x: n.p[0], z: n.p[1] }))
const sig = pts('signal').map((n) => ({ id: n.id, x: n.p[0], z: n.p[1] }))
const pn = pts('level_crossing').map((n) => ({ id: n.id, x: n.p[0], z: n.p[1] }))
const quais = osm.elements.filter((e) => e.type === 'way' && e.tags.railway === 'platform').map((w) => ({ id: w.id, pts: w.geometry.map(g).flat(), ferme: w.nodes[0] === w.nodes[w.nodes.length - 1] })).filter((q) => dedans([q.pts[0], q.pts[1]]))
const longueur = (p) => p.reduce((a, _, i) => (i % 2 === 0 && i > 1 ? a + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) : a), 0)
await writeFile(new URL('../../public/data/boulogne/rails-actuel.json', import.meta.url), JSON.stringify({ voies, aig, heur, sig, pn, quais }))
console.log(voies.length, 'voies', Math.round(voies.reduce((a, v) => a + longueur(v.pts), 0)), 'm ; ponts', voies.filter((v) => v.b).length, 'tunnels', voies.filter((v) => v.tn).length, '; aiguillages', aig.length, 'heurtoirs', heur.length, 'signaux', sig.length, 'PN', pn.length, 'quais', quais.length, '(fermés', quais.filter((q) => q.ferme).length + ')', '; écartées', JSON.stringify(ecartes))
