// node tools/boulogne/rails-historique.mjs — rails-osm.json (OpenStreetMap, ODbL) + docs/rails-elements.csv → public/data/boulogne/rails-historique.json
// Couche HISTORIQUE : voies OpenStreetMap « disused » ou « abandoned » (anciennes emprises). Aucun rail n'est dessiné : sur un échantillon de 12 emplacements
// de la photo aérienne IGN actuelle, aucun rail n'est visible (docs/RAILS-INVENTAIRE.md, section 12).
// Exclus : le complexe de l'Ave-Maria (statut contradictoire, à ne pas trancher) = tout ensemble de voies reliées par des nœuds communs à un tunnel désaffecté,
// plus les voies railway=rail classées « Information contradictoire » ; une voie en mer (525026368). Les lignes métriques (tramways, Bonningues) n'ont aucune géométrie ici.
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
const actuel = new Set(JSON.parse(await readFile(new URL('../../public/data/boulogne/rails-actuel.json', import.meta.url), 'utf8')).voies.map((v) => v.id))
const csv = (await readFile(new URL('../../docs/rails-elements.csv', import.meta.url), 'utf8')).replace(/^﻿/, '').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split(';').map((c) => c.replace(/^"|"$/g, '')))
const cert = new Map(csv.filter((r) => r[0] === 'voie').map((r) => [r[1], { commune: r[2], certitude: r[7] }]))
const EN_MER = new Set([525026368])
const URBAIN = new Set([1191944525]) // la photo aérienne montre une place pavée, ni rail ni terre : simple trace au sol
const ways = osm.elements.filter((e) => e.type === 'way' && e.tags.railway !== 'platform' && !actuel.has(e.id))
// composantes connexes par nœuds communs
const pere = new Map()
const racine = (a) => { while ((pere.get(a) ?? a) !== a) { pere.set(a, pere.get(pere.get(a))); a = pere.get(a) } return a }
for (const w of ways) for (const n of w.nodes) { pere.set(n, racine(n)); pere.set(racine(n), racine(w.nodes[0])) }
const comp = (w) => racine(w.nodes[0])
const exclues = new Set(ways.filter((w) => w.tags.tunnel).map(comp))
for (const w of ways) if (w.tags.railway === 'rail' && cert.get(String(w.id))?.certitude === 'Information contradictoire') exclues.add(comp(w))
const X = { min: -3250, max: 6250 }, Z = { min: -9250, max: 5250 }
const dedans = (p) => p[0] >= X.min && p[0] <= X.max && p[1] >= Z.min && p[1] <= Z.max
const voies = [], incertain = [], exclus = { ave_maria: [], en_mer: [], hors_zone: [] }
for (const w of ways) {
  const r = w.tags.railway
  if (exclues.has(comp(w))) {
    exclus.ave_maria.push(w.id)
    // couche « statut non confirmé » : tracé OSM conservé tel quel, avec l'état OSM et la certitude de l'inventaire
    incertain.push({ id: w.id, s: r, t: w.tags.tunnel ? 1 : 0, b: w.tags.bridge ? 1 : 0, ns: w.nodes, pts: w.geometry.map(g).flat(), cert: cert.get(String(w.id))?.certitude ?? '', commune: cert.get(String(w.id))?.commune ?? '' })
    continue
  }
  if (r !== 'disused' && r !== 'abandoned') continue // voies « rail » hors zone du jeu : réseau actuel, pas historique
  if (EN_MER.has(w.id)) { exclus.en_mer.push(w.id); continue }
  const pts = w.geometry.map(g)
  if (!pts.some(dedans)) { exclus.hors_zone.push(w.id); continue }
  voies.push({ id: w.id, s: r, b: w.tags.bridge ? 1 : 0, u: URBAIN.has(w.id) ? 1 : 0, ns: w.nodes, pts: pts.flat(), cert: cert.get(String(w.id))?.certitude ?? '', commune: cert.get(String(w.id))?.commune ?? '' })
}
const longueur = (p) => p.reduce((a, _, i) => (i % 2 === 0 && i > 1 ? a + Math.hypot(p[i] - p[i - 2], p[i + 1] - p[i - 1]) : a), 0)
await writeFile(new URL('../../public/data/boulogne/rails-historique.json', import.meta.url), JSON.stringify({ voies, exclus }))
await writeFile(new URL('../../public/data/boulogne/rails-incertain.json', import.meta.url), JSON.stringify({ voies: incertain }))
console.log(incertain.length, 'voies au statut non confirmé,', Math.round(incertain.reduce((a, v) => a + longueur(v.pts), 0)), 'm, dont tunnels', incertain.filter((v) => v.t).length, ', états', JSON.stringify(incertain.reduce((a, v) => (a[v.s] = (a[v.s] ?? 0) + 1, a), {})))
console.log(voies.length, 'voies', Math.round(voies.reduce((a, v) => a + longueur(v.pts), 0)), 'm ; ponts', voies.filter((v) => v.b).length, '; exclus', JSON.stringify(Object.fromEntries(Object.entries(exclus).map(([k, v]) => [k, v.length]))))
