// Parking sur le toit du Centre Liane et sa rampe ronde, relevés sur la photo aérienne IGN (BD ORTHO) et Street View 2025.
// Coordonnées en pixels de la photo relevée (8 px par mètre) ; le sol du toit est l'image public/textures/boulogne/liane-toit.jpg.
import * as THREE from 'three'
import { heightAt, type Sector } from './data.ts'
import { footprint, surfaceOf, type Mesh } from './batiments.ts'

type P = [number, number]
const SECTEUR = '1202_14140', X0 = -46, Z0 = 494.4, PX = 8, LARG = 1260, HAUT = 1849
const m = (u: number, v: number): P => [X0 + u / PX, Z0 + v / PX]

// blocs techniques et puits de lumière : contour (pixels), hauteur, 1 = petit puits de lumière
const SOLIDES: Array<[number[][], number, number]> = [[[[550,497],[589,484],[629,590],[592,602]],2.8,0],[[[702,1009],[785,990],[825,1105],[750,1120]],2.8,0],[[[495,1145],[622,1096],[712,1322],[572,1372]],3.2,0],[[[658,1368],[778,1336],[799,1390],[683,1433]],1.1,0],[[[441,527],[456,521],[462,539],[447,545]],1.3,1],[[[509,500],[524,494],[530,512],[515,518]],1.3,1],[[[469,599],[484,593],[490,611],[475,617]],1.3,1],[[[541,577],[556,571],[562,589],[547,595]],1.3,1],[[[554,822],[569,816],[575,834],[560,840]],1.3,1],[[[626,799],[641,793],[647,811],[632,817]],1.3,1],[[[584,898],[599,892],[605,910],[590,916]],1.3,1],[[[656,874],[671,868],[677,886],[662,892]],1.3,1],[[[669,1125],[684,1119],[690,1137],[675,1143]],1.3,1],[[[769,1175],[784,1169],[790,1187],[775,1193]],1.3,1],[[[699,1204],[714,1198],[720,1216],[705,1222]],1.3,1],[[[886,1477],[901,1471],[907,1489],[892,1495]],1.3,1]]
const MATS = [[465,343],[690,565],[450,655],[765,742],[832,925],[897,1110],[810,1239],[875,1418]]

// rampe : départ au bord est du toit, demi-tour autour de l'îlot planté (centre et rayon lus sur la photo), sortie au sol vers l'ouest
const CENTRE: P = [91.25, 596.5], R = 12.2, DEMI = 2.5
const AXE: P[] = [[77.75, 612.5], ...Array.from({ length: 25 }, (_, i): P => {
  const a = Math.PI / 2 - (i / 24) * Math.PI
  return [CENTRE[0] + R * Math.cos(a), CENTRE[1] + R * Math.sin(a)]
}), [80, 581]]
const LONGUEURS = AXE.reduce<number[]>((l, p, i) => [...l, i ? l[i - 1]! + Math.hypot(p[0] - AXE[i - 1]![0], p[1] - AXE[i - 1]![1]) : 0], [])
const TOTAL = LONGUEURS[LONGUEURS.length - 1]!

function dedans(ring: P[], x: number, z: number) {
  let inside = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, az] = ring[i]!, [bx, bz] = ring[j]!
    if ((az > z) !== (bz > z) && x < ((bx - ax) * (z - az)) / (bz - az) + ax) inside = !inside
  }
  return inside
}
function proche(x: number, z: number, a: P, b: P) {
  const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return { d: Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t), t }
}
const bord = (ring: P[], x: number, z: number) => Math.min(...ring.map((a, i) => proche(x, z, a, ring[(i + 1) % ring.length]!).d))
function rampe(x: number, z: number) {
  let d = Infinity, s = 0
  for (let i = 0; i + 1 < AXE.length; i++) {
    const q = proche(x, z, AXE[i]!, AXE[i + 1]!)
    if (q.d < d) { d = q.d; s = LONGUEURS[i]! + (LONGUEURS[i + 1]! - LONGUEURS[i]!) * q.t }
  }
  return { d, s }
}

export function liane(sector: Sector) {
  if (sector.id !== SECTEUR) return null
  const batiment = sector.buildings.map((b) => ({ b, ring: footprint(b.ring).points.map((p): P => [p.x, p.y]) })).find((q) => dedans(q.ring, 30, 610))
  if (!batiment) return null
  const ring = batiment.ring, toit = (batiment.b.base ?? 4.9) + (batiment.b.h ?? 10.4) + 0.55
  const pied = heightAt(sector, ...AXE[AXE.length - 1]!) + 0.05
  const niveau = (s: number) => toit + (pied - toit) * (s / TOTAL)
  const solides = SOLIDES.map(([pts, h, puits]) => ({ ring: pts.map(([u, v]) => m(u!, v!)), h, puits }))

  const height = (x: number, z: number) => {
    if (dedans(ring, x, z)) return toit
    const r = rampe(x, z)
    return r.d < DEMI + 0.3 ? niveau(r.s) : null
  }
  // undefined : ailleurs, le jeu décide ; null : libre ; texte : bloqué
  const blocked = (x: number, z: number, radius: number) => {
    const r = rampe(x, z), surToit = dedans(ring, x, z)
    if (surToit) {
      if (bord(ring, x, z) <= radius && !(r.d < DEMI - radius * 0.5)) return 'garde-corps'
      return solides.some((q) => dedans(q.ring, x, z) || bord(q.ring, x, z) < radius) ? 'toit' : null
    }
    if (r.d >= DEMI + radius) return undefined
    if (r.d < DEMI - Math.min(radius, DEMI - 0.4)) return null
    return niveau(r.s) - pied > 1.2 ? 'garde-corps' : undefined
  }
  const on = (x: number, z: number) => dedans(ring, x, z) || rampe(x, z).d < DEMI

  function mesh(): Mesh {
    const out: Mesh = { surfaces: new Map(), boxes: [], glass: [], discs: [] }
    const tri = (nom: string, a: number[], b: number[], c: number[], uv: (p: number[]) => number[] = (p) => [p[0]!, p[2]!]) => {
      const s = surfaceOf(out, nom)
      for (const p of [a, b, c]) { s.positions.push(...p); s.uvs.push(...uv(p)); s.colors.push(1, 1, 1) }
    }
    const double = (nom: string, a: number[], b: number[], c: number[]) => { tri(nom, a, b, c); tri(nom, a, c, b) }
    const photo = (p: number[]) => [((p[0]! - X0) * PX) / LARG, 1 - ((p[2]! - Z0) * PX) / HAUT]
    // dalle du toit, tournée vers le haut
    for (const [i, j, k] of THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])) {
      const [a, b, c] = [ring[i!]!, ring[j!]!, ring[k!]!].map(([x, z]) => [x, toit, z]) as [number[], number[], number[]]
      const haut = (b[2]! - a[2]!) * (c[0]! - a[0]!) - (b[0]! - a[0]!) * (c[2]! - a[2]!) > 0
      tri('liane_toit', a, haut ? b : c, haut ? c : b, photo)
    }
    // mur vertical entre deux points, de y0 à y1, visible des deux côtés
    const mur = (a: P, b: P, a0: number, b0: number, haut: number, epais: number, couleur: string) => {
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2
      out.boxes.push([x, (a0 + b0) / 2 + haut / 2, z, l, haut, epais, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), couleur])
    }
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]!, n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2)
      for (let k = 0; k < n; k++) {
        const [p, q] = [k, k + 1].map((t): P => [a[0] + ((b[0] - a[0]) * t) / n, a[1] + ((b[1] - a[1]) * t) / n]) as [P, P]
        if (rampe((p[0] + q[0]) / 2, (p[1] + q[1]) / 2).d > DEMI + 0.4) mur(p, q, toit - 0.6, toit - 0.6, 1.7, 0.3, '#c9c5ba')
      }
    })
    // façades (Street View 2025) : panneaux blancs en pointes de diamant, vitrines sombres en bas, bandeau béton en haut
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]!, l = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (l < 0.5) return
      let nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l
      if (dedans(ring, (a[0] + b[0]) / 2 + nx * 0.3, (a[1] + b[1]) / 2 + nz * 0.3)) { nx = -nx; nz = -nz }
      const n = Math.max(1, Math.round(l / 1.6))
      for (let k = 0; k < n; k++) {
        const at = (t: number, y: number, sortie: number) => [a[0] + ((b[0] - a[0]) * (k + t)) / n + nx * sortie, y, a[1] + ((b[1] - a[1]) * (k + t)) / n + nz * sortie]
        const [mx, , mz] = at(0.5, 0, 0.3), sol = heightAt(sector, mx!, mz!), haut = toit - 0.7
        if (rampe(mx!, mz!).d < DEMI + 0.4) continue
        const vitrine = Math.floor(k / 3) % 3 === 1, depart = vitrine ? sol + 3.4 : sol
        const quad = (nom: string, y0: number, y1: number, s: number) => { double(nom, at(0, y0, s), at(1, y0, s), at(1, y1, s)); double(nom, at(0, y0, s), at(1, y1, s), at(0, y1, s)) }
        if (vitrine) { quad('liane_vitrine', sol, depart, 0.16); quad('liane_beton', sol + 3.25, depart, 0.2) }
        const rangs = Math.max(1, Math.round((haut - depart) / 1.6))
        for (let r = 0; r < rangs; r++) {
          const y0 = depart + ((haut - depart) * r) / rangs, y1 = depart + ((haut - depart) * (r + 1)) / rangs, pointe = at(0.5, (y0 + y1) / 2, 0.38)
          const c = [at(0, y0, 0.18), at(1, y0, 0.18), at(1, y1, 0.18), at(0, y1, 0.18)]
          c.forEach((p, j) => double('liane_panneau', p, c[(j + 1) % 4]!, pointe))
        }
        quad('liane_beton', haut, toit + 0.2, 0.3)
      }
    })
    for (const q of solides) {
      const c = q.ring.reduce<P>((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])
      q.ring.forEach((a, i) => {
        const b = q.ring[(i + 1) % 4]!
        if (q.puits) double('liane_beton', [a[0], toit, a[1]], [b[0], toit, b[1]], [c[0], toit + q.h, c[1]])
        else {
          double('liane_beton', [a[0], toit, a[1]], [b[0], toit, b[1]], [b[0], toit + q.h, b[1]])
          double('liane_beton', [a[0], toit, a[1]], [b[0], toit + q.h, b[1]], [a[0], toit + q.h, a[1]])
          double('liane_beton', [a[0], toit + q.h, a[1]], [b[0], toit + q.h, b[1]], [c[0], toit + q.h, c[1]])
        }
      })
    }
    for (const [u, v] of MATS) { const [x, z] = m(u!, v!); out.boxes.push([x, toit + 2, z, 0.14, 4, 0.14, 0, '#8d9093'], [x, toit + 4.05, z, 0.7, 0.14, 0.25, 0.37, '#8d9093']) }
    // rampe : chaussée, dessous en béton, deux garde-corps pleins
    for (let s = 0; s < TOTAL; s += 1) {
      const coupe = (d: number, ecart: number, dy: number) => {
        let i = 0
        while (i + 2 < AXE.length && LONGUEURS[i + 1]! < d) i++
        const a = AXE[i]!, b = AXE[i + 1]!, l = LONGUEURS[i + 1]! - LONGUEURS[i]!, t = (d - LONGUEURS[i]!) / l
        const nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l
        return [a[0] + (b[0] - a[0]) * t + nx * ecart, niveau(d) + dy, a[1] + (b[1] - a[1]) * t + nz * ecart]
      }
      const fin = Math.min(TOTAL, s + 1)
      for (const [nom, dy] of [['asphalte', 0.04], ['liane_beton', -0.45]] as const) {
        const a = coupe(s, -DEMI, dy), b = coupe(s, DEMI, dy), c = coupe(fin, DEMI, dy), d = coupe(fin, -DEMI, dy)
        double(nom, a, b, c); double(nom, a, c, d)
      }
      for (const cote of [-DEMI, DEMI]) {
        const a = coupe(s, cote, -0.45), b = coupe(fin, cote, -0.45), c = coupe(fin, cote, 0.9), d = coupe(s, cote, 0.9)
        if (!dedans(ring, a[0]!, a[2]!)) { double('liane_beton', a, b, c); double('liane_beton', a, c, d) }
      }
    }
    // tambour central qui porte la rampe (Street View)
    const haut = (toit + pied) / 2
    for (let i = 0; i < 24; i++) {
      const [a, b] = [i, i + 1].map((k): P => [CENTRE[0] + 6 * Math.cos((k / 24) * 2 * Math.PI), CENTRE[1] + 6 * Math.sin((k / 24) * 2 * Math.PI)]) as [P, P]
      mur(a, b, pied - 0.3, pied - 0.3, haut - pied, 0.3, '#bdb9ae')
    }
    return out
  }
  return { height, blocked, on, mesh, toit, pied }
}
