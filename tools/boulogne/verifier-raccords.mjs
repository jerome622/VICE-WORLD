// node tools/boulogne/verifier-raccords.mjs — vérification automatique des raccordements des 3 couches ferroviaires (actuelle, anciennes emprises, statut non confirmé).
// Lit les 3 fichiers de données du jeu + rails-osm.json. Écrit docs/rails-raccords.csv (une ligne par extrémité libre).
// Code de sortie 1 si une ANOMALIE est trouvée (voie dégénérée, nœud à deux positions, jonction manquante, cassure de voie, voie dans deux couches).
// Une extrémité libre n'est pas une anomalie : elle est classée (heurtoir OSM, limite des données, secteur absent du jeu, impasse non étiquetée).
import { readFile, writeFile } from 'node:fs/promises'
const B = new URL('../../public/data/boulogne/', import.meta.url)
const lire = async (f) => JSON.parse(await readFile(new URL(f, B), 'utf8'))
const couches = { actuel: (await lire('rails-actuel.json')).voies, historique: (await lire('rails-historique.json')).voies, incertain: (await lire('rails-incertain.json')).voies }
const osm = JSON.parse(await readFile(new URL('../../tools/boulogne/rails-osm.json', import.meta.url), 'utf8')).elements
const tuiles = new Set((await lire('manifest.json')).tiles.map((t) => `${t.x},${t.z}`))
const existe = (x, z) => tuiles.has(`${Math.floor((x + 3250) / 500) * 500 - 3250},${Math.floor((z + 3250) / 500) * 500 - 3250}`)
const etiquette = new Map(osm.filter((e) => e.type === 'node' && e.tags).map((e) => [e.id, e.tags.railway]))
const csvCommunes = (await readFile(new URL('../../docs/rails-elements.csv', import.meta.url), 'utf8')).replace(/^﻿/, '').split(/\r?\n/).slice(1).filter(Boolean).map((l) => l.split(';').map((c) => c.replace(/^"|"$/g, '')))
const commune = new Map(csvCommunes.filter((r) => r[0] === 'voie').map((r) => [r[1], r[2]]))
const SEUIL_CASSURE = 5 // m : deux extrémités de voies différentes plus proches que cela, face à face dans l'axe, sans nœud commun = cassure
const SEUIL_JONCTION = 1.5 // m : une extrémité sur le tracé d'une autre voie, sans nœud commun = jonction manquante
const anomalies = [], lignes = []
const toutes = Object.entries(couches).flatMap(([c, vs]) => vs.map((v) => ({ ...v, couche: c, p: v.pts ?? [] })))
const extr = (v, fin) => {
  const i = fin ? v.p.length - 2 : 0, j = fin ? i - 2 : 2, dx = v.p[i] - v.p[j], dz = v.p[i + 1] - v.p[j + 1], l = Math.hypot(dx, dz) || 1
  return { x: v.p[i], z: v.p[i + 1], n: v.ns[fin ? v.ns.length - 1 : 0], ux: dx / l, uz: dz / l } // (ux, uz) : direction de la voie vers l'extérieur de son extrémité
}
const lats = osm.filter((e) => e.type === 'way').flatMap((w) => w.geometry.map((g) => [g.lat, g.lon]))
const bbox = { s: Math.min(...lats.map((l) => l[0])), n: Math.max(...lats.map((l) => l[0])), w: Math.min(...lats.map((l) => l[1])), e: Math.max(...lats.map((l) => l[1])) }
const osmWays = new Map(osm.filter((e) => e.type === 'way').map((w) => [w.id, w]))
const limiteDonnees = (v, fin) => { const w = osmWays.get(v.id); if (!w) return false; const g = w.geometry[fin ? w.geometry.length - 1 : 0]; const m = 0.0004; return g.lat < bbox.s + m || g.lat > bbox.n - m || g.lon < bbox.w + m || g.lon > bbox.e - m }

// 1. voies dégénérées, doublons entre couches, nœuds à deux positions
const vus = new Map(), pos = new Map()
for (const v of toutes) {
  if (v.p.length < 4) anomalies.push(`voie ${v.id} (${v.couche}) : moins de 2 points`)
  if (vus.has(v.id) && vus.get(v.id) !== v.couche) anomalies.push(`voie ${v.id} présente dans deux couches : ${vus.get(v.id)} et ${v.couche}`)
  vus.set(v.id, v.couche)
  if (v.ns.length !== v.p.length / 2) anomalies.push(`voie ${v.id} (${v.couche}) : ${v.ns.length} nœuds pour ${v.p.length / 2} points`)
  v.ns.forEach((n, i) => { const q = pos.get(n); const x = v.p[2 * i], z = v.p[2 * i + 1]; if (q && Math.hypot(q[0] - x, q[1] - z) > 0.5) anomalies.push(`nœud ${n} à deux positions (${v.id})`); pos.set(n, [x, z]) })
}
// 2. extrémités
const nbVoies = new Map()
for (const v of toutes) for (const n of new Set(v.ns)) nbVoies.set(n, (nbVoies.get(n) ?? 0) + 1)
const bouts = toutes.flatMap((v) => [false, true].map((fin) => ({ v, fin, ...extr(v, fin) })))
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
const R = { relie: 0 }
for (const e of bouts) {
  const relie = nbVoies.get(e.n) > 1 // nœud partagé avec une autre voie (ou la même voie en boucle)
  if (relie) { R.relie++; continue }
  // voisins sans nœud commun
  let plusProcheBout = null, surTrace = null
  for (const o of toutes) {
    if (o === e.v) continue
    for (const f of [false, true]) { const x = extr(o, f); const d = dist([e.x, e.z], [x.x, x.z]); if (x.n !== e.n && (!plusProcheBout || d < plusProcheBout.d)) {
        const vx = (x.x - e.x) / (d || 1), vz = (x.z - e.z) / (d || 1)
        plusProcheBout = { d, id: o.id, couche: o.couche, dansLAxe: e.ux * vx + e.uz * vz > 0.8 && x.ux * -vx + x.uz * -vz > 0.8 } // les deux bouts se regardent dans l'axe = voie coupée ; sinon voie parallèle voisine
      } }
    for (let i = 0; i + 3 < o.p.length; i += 2) { // distance au segment
      const ax = o.p[i], az = o.p[i + 1], bx = o.p[i + 2], bz = o.p[i + 3], L2 = (bx - ax) ** 2 + (bz - az) ** 2 || 1
      const t = Math.max(0, Math.min(1, ((e.x - ax) * (bx - ax) + (e.z - az) * (bz - az)) / L2)), d = Math.hypot(e.x - (ax + t * (bx - ax)), e.z - (az + t * (bz - az)))
      if (!surTrace || d < surTrace.d) surTrace = { d, id: o.id, couche: o.couche }
    }
  }
  let classe
  const tag = etiquette.get(e.n)
  if (tag === 'buffer_stop' || tag === 'derail') classe = 'impasse confirmée (heurtoir OSM)'
  else if (!existe(e.x, e.z)) classe = 'limite du jeu (secteur absent)'
  else if (limiteDonnees(e.v, e.fin)) classe = 'limite des données (bord de la zone d\'extraction OSM)'
  else classe = 'impasse non étiquetée (OSM sans heurtoir)'
  if (classe.startsWith('impasse non étiquetée') && plusProcheBout && plusProcheBout.d < 30) classe = plusProcheBout.d < SEUIL_CASSURE ? 'voie parallèle voisine (bouts côte à côte)' : 'lacune possible dans OSM (bout d\'une autre voie à moins de 30 m, non relié ; rien n\'est ajouté)'
  if (plusProcheBout && plusProcheBout.d < SEUIL_CASSURE && plusProcheBout.dansLAxe) { anomalies.push(`cassure : voie ${e.v.id} (${e.v.couche}) finit à ${plusProcheBout.d.toFixed(1)} m de la voie ${plusProcheBout.id} sans nœud commun`); classe = 'ANOMALIE : cassure' }
  else if (surTrace && surTrace.d < SEUIL_JONCTION) { anomalies.push(`jonction manquante : voie ${e.v.id} (${e.v.couche}) finit sur le tracé de la voie ${surTrace.id} (${surTrace.d.toFixed(1)} m) sans nœud commun`); classe = 'ANOMALIE : jonction manquante' }
  lignes.push([e.v.id, e.v.couche, e.fin ? 'fin' : 'début', Math.round(e.x), Math.round(e.z), commune.get(String(e.v.id)) ?? '', e.v.s ?? '', (e.v.couche === 'actuel' ? e.v.tn : e.v.t) ? 'tunnel' : '', classe, plusProcheBout ? `${plusProcheBout.d.toFixed(0)} m (voie ${plusProcheBout.id}, ${plusProcheBout.couche}${plusProcheBout.d < SEUIL_CASSURE ? ', voisine latérale' : ''})` : ''])
}
const resume = {}
for (const l of lignes) { const k = `${l[1]} / ${l[8]}`; resume[k] = (resume[k] ?? 0) + 1 }
await writeFile(new URL('../../docs/rails-raccords.csv', import.meta.url), '﻿' + ['voie;couche;extrémité;x_jeu;z_jeu;commune;état OSM;tunnel;classe;bout de voie le plus proche'].concat(lignes.map((l) => l.map((c) => `"${c}"`).join(';'))).join('\r\n'))
console.log('voies :', Object.fromEntries(Object.entries(couches).map(([k, v]) => [k, v.length])), '| extrémités reliées par un nœud :', R.relie, '| libres :', lignes.length)
console.log(Object.entries(resume).sort().map(([k, n]) => `  ${n}  ${k}`).join('\n'))
console.log(anomalies.length ? 'ANOMALIES (' + anomalies.length + ') :\n  ' + anomalies.join('\n  ') : 'Aucune anomalie de raccordement.')
process.exit(anomalies.length ? 1 : 0)
