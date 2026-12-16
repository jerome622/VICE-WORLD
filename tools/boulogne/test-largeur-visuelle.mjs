// node tools/boulogne/test-largeur-visuelle.mjs — largeur VISUELLE de chaussée (mission 26) : rues étroites, grand axe, raccords, carrefours, trottoirs/pistes, passages piétons, et collisions inchangées.
import './sans-giratoires.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { emptyMesh, footprint, occupancy } from '../../src/boulogne/batiments.ts'
import { streetNetwork, street, walkWidth } from '../../src/boulogne/rues.ts'
import { RELEVES, matiereChaussee, matiereBord } from '../../src/boulogne/releves-routes.ts'

assert.equal(matiereChaussee('terre'), 'terre_battue')
assert.equal(matiereBord(undefined), undefined)
assert.equal(matiereBord('terre'), 'terre_battue')

const id = '1205_14144'
const sector = JSON.parse(await readFile(new URL(`../../public/data/boulogne/${id}.json`, import.meta.url), 'utf8'))
const prints = sector.buildings.map((b) => footprint(b.ring))
const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints) })
delete RELEVES[id] // essais dans ce processus seulement : aucun relevé réel
const run = (road, rel, obstacles = []) => {
  RELEVES[id] = rel ? { [road.index]: rel } : {}
  const m = emptyMesh(); street(m, obstacles, net, road, 0, road.length, true); delete RELEVES[id]; return m
}
const pos = (m, name) => m.surfaces.get(name)?.positions ?? []
const distAxe = (road, x, z) => { let best = 1e9; for (let i = 1; i < road.pts.length; i++) { const [ax, , az] = road.pts[i - 1], [bx, , bz] = road.pts[i], dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / l2)); best = Math.min(best, Math.hypot(x - ax - t * dx, z - az - t * dz)) } return best }
// largeur latérale maximale de l'enrobé autour de l'abscisse s (vertex à moins de 3 m le long de l'axe)
const lateral = (m, road, s, name = 'asphalte') => {
  const c = (() => { let acc = 0; for (let i = 1; i < road.pts.length; i++) { const l = Math.hypot(road.pts[i][0] - road.pts[i - 1][0], road.pts[i][2] - road.pts[i - 1][2]); if (acc + l >= s) { const t = (s - acc) / l; return [road.pts[i - 1][0] + t * (road.pts[i][0] - road.pts[i - 1][0]), road.pts[i - 1][2] + t * (road.pts[i][2] - road.pts[i - 1][2])] } acc += l } return [road.pts.at(-1)[0], road.pts.at(-1)[2]] })()
  const p = pos(m, name); let max = 0
  for (let k = 0; k < p.length; k += 3) if (Math.hypot(p[k] - c[0], p[k + 2] - c[1]) < 5) max = Math.max(max, distAxe(road, p[k], p[k + 2]))
  return max
}
const touch = (a, pt) => a.pts.some((p) => Math.hypot(p[0] - pt[0], p[2] - pt[2]) < 0.8)
const plain = net.roads.filter((r) => r.level <= 0 && r.kind === 'Route à 1 chaussée')

// 1. rue étroite : 3 m sur une chaussée de 5 m ou plus
const sansTrottoir = (r) => [-1, 1].every((sd) => { for (let s = 1; s < r.length; s += 2) if (walkWidth(net, r, s, sd) > 0) return false; return true })
const wide = net.roads.filter((r) => r.level <= 0 && r.kind === 'Route à 1 chaussée').filter((r) => r.w >= 5 && r.length > 40 && sansTrottoir(r)).sort((a, b) => b.length - a.length)[0]
assert.ok(wide, 'rue de test')
const mid = wide.length / 2
const base = run(wide), narrow = run(wide, { chaussee: { largeur: 3 } })
assert.ok(lateral(base, wide, mid) > wide.w / 2 - 0.3, 'sans relevé : pleine largeur')
assert.ok(lateral(narrow, wide, mid) < 1.7, 'rue étroite : 3 m visuels')
// 2. grand axe : un relevé plus large que la route ne l'élargit jamais ; sans relevé le maillage est identique
const axe = net.roads.filter((r) => r.level <= 0 && r.kind === 'Route à 1 chaussée').sort((a, b) => b.w - a.w)[0]
const a0 = run(axe), a1 = run(axe, { chaussee: { largeur: axe.w + 6 } })
assert.ok(lateral(a1, axe, axe.length / 2) <= axe.w / 2 + 6.01, 'élargissement plafonné à +6 m')
assert.equal(JSON.stringify(run(axe)), JSON.stringify(a0), 'sans relevé : maillage stable')
// 3. deux tronçons voisins de largeurs différentes : le raccord rejoint la moyenne
let pair
for (const a of plain) { if (a.w < 4 || a.length < 16) continue; for (const b of plain) if (b !== a && b.w >= 4 && b.length > 16 && [a.pts[0], a.pts.at(-1)].some((q) => touch(b, q))) { pair = [a, b]; break } if (pair) break }
assert.ok(pair, 'deux tronçons voisins')
const [A, B] = pair, atStart = touch(B, A.pts[0])
RELEVES[id] = { [A.index]: { chaussee: { largeur: 3, raccord: 6 } }, [B.index]: { chaussee: { largeur: 5 } } }
const mA = emptyMesh(); street(mA, [], net, A, 0, A.length, true); delete RELEVES[id]
const endS = atStart ? 0.3 : A.length - 0.3
const attendu = (1.5 + 2.5) / 2
assert.ok(Math.abs(lateral(mA, A, endS) - attendu) < 0.2 && Math.abs(lateral(mA, A, A.length / 2) - 1.5) < 0.2, 'raccord : moyenne des deux largeurs au nœud, largeur propre au milieu')
// 4. carrefour sans voisin relevé : la chaussée rejoint la largeur physique au nœud
assert.ok(lateral(narrow, wide, 0.3) > 1.7 || !([wide.pts[0], wide.pts.at(-1)].some((q) => net.roads.some((o) => o !== wide && touch(o, q)))), 'carrefour : retour à la largeur physique')
// 5. trottoirs et piste cyclable : le côté de la bande reste physique
const bande = run(wide, { chaussee: { largeur: 3 }, piste: { cote: 'gauche', type: 'bande', couleur: 'rouge', largeur: 1.5 } })
assert.ok(pos(bande, 'velo_rouge').length > 0, 'bande cyclable conservée sur chaussée étroite')
assert.ok(lateral(bande, wide, mid) >= lateral(narrow, wide, mid), 'côté de la bande à la limite physique')
// 6. passage piéton : nombre réel de bandes (5 à 7)
const withZebra = net.roads.find((r) => r.level <= 0 && r.kind === 'Route à 1 chaussée' && r.w >= 5 && (net.crossings.get(r.id) ?? []).some((c) => c.zebra !== false))
assert.ok(withZebra, 'route avec passage piéton')
const nb = (n) => pos(run(withZebra, { chaussee: { largeur: withZebra.w - 0.5, bandes: n } }), 'peinture').length
assert.ok(nb(5) < nb(6) && nb(6) < nb(7) && nb(7) - nb(6) === nb(6) - nb(5), 'chaque bande ajoutée = un rectangle de plus')
// collisions : obstacles et tracé physique strictement inchangés
const wBefore = wide.w, ptsBefore = JSON.stringify(wide.pts)
const o0 = [], o1 = []; run(wide, undefined, o0); run(wide, { chaussee: { largeur: 3, matiere: 'terre', bandes: 6 } }, o1)
assert.equal(JSON.stringify(o1), JSON.stringify(o0), 'obstacles (collisions) identiques')
assert.equal(wide.w, wBefore); assert.equal(JSON.stringify(wide.pts), ptsBefore)
const mid2 = (() => { const f = wide.pts[Math.floor(wide.pts.length / 2)]; return f })()
assert.ok(net.onRoad(mid2[0], mid2[2], -1), 'onRoad inchangé')
// terre : matière dédiée
assert.ok(pos(run(wide, { chaussee: { largeur: 3, matiere: 'terre' } }), 'terre_battue').length > 0, 'chemin de terre')
// mission 28 : élargissement visuel au-delà de la largeur physique (côté sans trottoir), rouge-brun, surélévation ; collisions inchangées
const big = run(wide, { chaussee: { largeur: wide.w + 3 } })
assert.ok(lateral(big, wide, mid) > wide.w / 2 + 1.2, 'chaussée visuellement élargie')
assert.ok(lateral(big, wide, 0.3) < lateral(big, wide, mid), 'raccord : retour vers la largeur physique au bout (carrefour)')
const rouge = run(wide, { chaussee: { largeur: wide.w, matiere: 'rouge' } })
assert.ok(pos(rouge, 'enrobe_rouge').length > 0 && pos(rouge, 'asphalte').length < pos(base, 'asphalte').length, 'revêtement rouge-brun')
const maxY = (m, name) => { const p = pos(m, name); let y = -1e9; for (let k = 1; k < p.length; k += 3) y = Math.max(y, p[k]); return y }
assert.ok(maxY(run(wide, { chaussee: { sureleve: 0.05 } }), 'asphalte') > maxY(base, 'asphalte') + 0.04, 'surélévation visuelle')
assert.ok(maxY(run(wide, { chaussee: { sureleve: 5 } }), 'asphalte') < maxY(base, 'asphalte') + 0.07, 'surélévation plafonnée')
const o2 = []; run(wide, { chaussee: { largeur: wide.w + 6, matiere: 'rouge', sureleve: 0.05 } }, o2)
assert.equal(JSON.stringify(o2), JSON.stringify(o0), 'obstacles identiques avec élargissement')
assert.equal(wide.w, wBefore); assert.equal(JSON.stringify(wide.pts), ptsBefore)
// 13. accotement d'herbe (mission 35) : posé à 1,8 m contre la chaussée, jamais sur la chaussée, jamais côté trottoir, collisions inchangées
assert.equal(matiereBord('herbe'), 'herbe')
assert.equal(pos(base, 'herbe').length, 0, 'sans relevé : pas d\'herbe')
const herbe = run(wide, { chaussee: { bord: 'herbe' } }), hp = pos(herbe, 'herbe')
assert.ok(hp.length > 0, 'herbe posée')
let hMin = 1e9, hMax = 0
for (let k = 0; k < hp.length; k += 3) { const d = distAxe(wide, hp[k], hp[k + 2]); hMin = Math.min(hMin, d); hMax = Math.max(hMax, d) }
assert.ok(hMin > wide.w / 2 - 0.1 && hMax < wide.w / 2 + 1.9, 'herbe entre le bord de chaussée et 1,8 m')
assert.equal(JSON.stringify(pos(herbe, 'asphalte')), JSON.stringify(pos(base, 'asphalte')), 'chaussée inchangée par l\'herbe')
const urbain = net.roads.find((r) => r.level <= 0 && r.kind === 'Route à 1 chaussée' && r.length > 30 && [-1, 1].every((sd) => walkWidth(net, r, r.length / 2, sd) > 0.7))
assert.ok(urbain, 'tronçon à trottoirs des deux côtés')
if (urbain) assert.equal(lateral(run(urbain, { chaussee: { bord: 'herbe' } }), urbain, urbain.length / 2, 'herbe'), 0, 'aucune herbe au droit des trottoirs')
// 14. bande de gravillons d'UN côté (mission 37) : rien sans relevé, entre le bord de chaussée et 3 m, côtés gauche et droite différents, chaussée inchangée
assert.equal(pos(base, 'gravillon').length, 0, 'sans relevé : pas de gravillons')
const gd = pos(run(wide, { chaussee: { bord: 'gravillon', bordCote: 'droite' } }), 'gravillon'), gg = pos(run(wide, { chaussee: { bord: 'gravillon', bordCote: 'gauche' } }), 'gravillon')
assert.ok(gd.length > 0 || gg.length > 0, 'gravillons posés d\'au moins un côté')
assert.notEqual(JSON.stringify(gd), JSON.stringify(gg), 'les deux côtés ne donnent pas la même bande')
for (const g of [gd, gg]) for (let k = 0; k < g.length; k += 3) { const d = distAxe(wide, g[k], g[k + 2]); assert.ok(d > wide.w / 2 - 0.1 && d < wide.w / 2 + 3.1, 'gravillons entre le bord de chaussée et 3 m') }
console.log('OK test-largeur-visuelle : étroite, grand axe, raccords, carrefour, piste, passage, collisions')
