// Station Liane (quais Marinéo, boulevard Daunou), relevée sur la photo aérienne IGN et Street View juin 2025.
// Repère (X, Y) : photo redressée, 20 unités par mètre, X le long du boulevard vers le rond-point, Y vers le sud.
// Sol : public/textures/boulogne/liane-station.jpg, fabriqué par tools/boulogne/station-liane/sol.py.
import { soilAt } from './sol.ts'
import { surfaceOf, type Mesh } from './batiments.ts'
import type { Sector } from './data.ts'

type P = [number, number]
const SECTEUR = '1202_14140', A = (30.466 * Math.PI) / 180, C = Math.cos(A), S = Math.sin(A), ANGLE = -A
function monde(X: number, Y: number): P {
  const du = X / 2 - 20 - 450, dv = Y / 2 + 720 - 900
  return [20 + (450 + C * du - S * dv) / 10, 450 + (900 + S * du + C * dv) / 10]
}
function local(x: number, z: number): P {
  const dx = (x - 20) * 10 - 450, dz = (z - 450) * 10 - 900
  return [(450 + C * dx + S * dz + 20) * 2, (900 - S * dx + C * dz - 720) * 2]
}
const ZONE: P[] = [[-1100, 262], [2500, 262], [2500, 700], [2100, 760], [-700, 760], [-760, 660], [-1100, 640]]
const NORD: P[] = [[-1100, 345], [340, 345], [450, 372], [760, 375], [860, 350], [960, 335], [1390, 338], [1430, 360], [1500, 312], [1700, 325], [1930, 362], [2300, 365], [2400, 340], [2500, 330]]
const SUD: P[] = [[-1100, 480], [-960, 560], [-700, 628], [560, 635], [640, 592], [900, 625], [1180, 625], [1240, 600], [1700, 602], [1790, 640], [1900, 660], [2500, 660]]
const ABRIS: Array<[number, 1 | -1]> = [[334, -1], [1312, -1], [1734, -1], [924, 1], [1334, 1]] // X, côté (-1 nord, 1 sud)
const ARRETS: Array<[number, 1 | -1]> = [[120, -1], [560, -1], [1180, -1], [1620, -1], [360, 1], [800, 1], [1080, 1], [1470, 1]]

// un bus par arrêt, rangé le long de sa bordure, portes côté trottoir : X = milieu du bus, Y = à 1,5 m de la bordure
export const BUS_A_QUAI = ([[120, 375], [560, 405], [1180, 367], [1620, 355], [360, 605], [800, 566], [1080, 585], [1470, 572]] as const).map(([X, Y], i) => {
  const [x, z] = monde(X, Y)
  // deux bus replacés par l'utilisateur (21/12), relevés dans sa partie
  if (i === 1) return { x: 2.17, z: 503.88, heading: 1.0 }
  if (i === 5) return { x: 11.01, z: 522.02, heading: -2.116 }
  return { x, z, heading: i < 4 ? Math.PI / 2 - A : -Math.PI / 2 - A } // quai nord vers l'ouest, quai sud vers le rond-point
})

export function dansStation(sectorId: string, x: number, z: number) {
  if (sectorId !== SECTEUR) return false
  const [X, Y] = local(x, z)
  let dedans = false
  for (let i = 0, j = ZONE.length - 1; i < ZONE.length; j = i++) {
    const [ax, ay] = ZONE[i]!, [bx, by] = ZONE[j]!
    if ((ay > Y) !== (by > Y) && X < ((bx - ax) * (Y - ay)) / (by - ay) + ax) dedans = !dedans
  }
  return dedans
}
// un lampadaire tombé sur la chaussée est reporté sur le trottoir le plus proche
export function horsChaussee(sectorId: string, x: number, z: number): P {
  if (!dansStation(sectorId, x, z)) return [x, z]
  const [X, Y] = local(x, z)
  return Y < 320 || Y > 645 ? [x, z] : monde(X, Y < 470 ? 300 : 665)
}

// vrai sur l'asphalte entre les deux bordures (aucun arbre n'y pousse)
export function surChaussee(sectorId: string, x: number, z: number) {
  if (!dansStation(sectorId, x, z)) return false
  const Y = local(x, z)[1]
  return Y > 325 && Y < 640
}

export function station(sector: Sector, inBuilding: (x: number, z: number) => boolean) {
  if (sector.id !== SECTEUR) return null
  const obstacles: Array<[number, number, number]> = []
  const mesh: Mesh = { surfaces: new Map(), boxes: [], glass: [], discs: [] }
  const sol = (x: number, z: number) => soilAt(sector, x, z)
  const pose = (nom: string, pts: number[][], uvs: number[][]) => {
    const s = surfaceOf(mesh, nom)
    for (const i of [0, 1, 2, 0, 2, 3]) { s.positions.push(...pts[i]!); s.uvs.push(...uvs[i]!); s.colors.push(1, 1, 1) }
  }
  const uv = (X: number, Y: number) => [(X + 1100) / 3600, 1 - (Y - 260) / 500]
  // sol : carreaux de 1 m posés sur le relief
  for (let X = -1100; X < 2500; X += 20) for (let Y = 260; Y < 760; Y += 20) {
    const [cx, cz] = monde(X + 10, Y + 10)
    if (!dansStation(sector.id, cx, cz) || inBuilding(cx, cz)) continue
    const coins: P[] = [[X, Y], [X, Y + 20], [X + 20, Y + 20], [X + 20, Y]]
    pose('liane_station', coins.map((c) => { const [x, z] = monde(...c); return [x, sol(x, z) + 0.07, z] }), coins.map((c) => uv(...c)))
  }
  // boîte posée en (X, Y) : along le long du boulevard, deep en travers (mètres), base au-dessus du sol
  const boite = (X: number, Y: number, base: number, along: number, haut: number, deep: number, couleur: string) => {
    const [x, z] = monde(X, Y)
    mesh.boxes.push([x, sol(x, z) + base + haut / 2, z, along, haut, deep, ANGLE, couleur])
  }
  const bloque = (X: number, Y: number, r: number) => { const [x, z] = monde(X, Y); obstacles.push([x, z, r]) }
  // bordures : ruban continu qui suit le relief, interrompu aux passages piétons
  for (const bord of [NORD, SUD]) for (let i = 0; i + 1 < bord.length; i++) {
    const [ax, ay] = bord[i]!, [bx, by] = bord[i + 1]!, l = Math.hypot(bx - ax, by - ay), n = Math.ceil(l / 10)
    const ex = (-(by - ay) / l) * 1.8, ey = ((bx - ax) / l) * 1.8 // demi-largeur : 9 cm
    for (let k = 0; k < n; k++) {
      const coin = (t: number, c: number, haut: number) => {
        const [x, z] = monde(ax + (bx - ax) * t + ex * c, ay + (by - ay) * t + ey * c)
        return [x, sol(x, z) + haut, z]
      }
      const t0 = k / n, t1 = (k + 1) / n, X = ax + (bx - ax) * t0
      if ((X > 555 && X < 650) || (X > 2410 && X < 2480)) continue
      const plat = [[0, 0], [1, 0], [1, 1], [0, 1]]
      pose('liane_beton', [coin(t0, -1, 0.17), coin(t1, -1, 0.17), coin(t1, 1, 0.17), coin(t0, 1, 0.17)], plat)
      for (const c of [-1, 1]) pose('liane_beton', [coin(t0, c, 0.02), coin(t1, c, 0.02), coin(t1, c, 0.17), coin(t0, c, 0.17)], plat)
    }
  }
  // abris vitrés : fond et joues en verre, toit plat clair, banc, ouverts vers la chaussée
  for (const [X, cote] of ABRIS) {
    const Y = cote < 0 ? 292 : 668, fond = Y + cote * 12
    for (const dx of [-40, 0, 40]) boite(X + dx, fond, 0.05, 0.07, 2.4, 0.07, '#5d6469')
    for (const dx of [-40, 40]) boite(X + dx, Y - cote * 10, 0.05, 0.07, 2.4, 0.07, '#5d6469')
    boite(X, Y, 2.45, 4.4, 0.12, 1.6, '#d9dcdd')
    boite(X - 10, Y + cote * 6, 0.45, 2.2, 0.08, 0.4, '#3c4247')
    const vitre = (X0: number, Y0: number, X1: number, Y1: number) => {
      const [a, b] = [monde(X0, Y0), monde(X1, Y1)], ya = sol(...a), yb = sol(...b)
      pose('liane_verre', [[a[0], ya + 0.35, a[1]], [b[0], yb + 0.35, b[1]], [b[0], yb + 2.3, b[1]], [a[0], ya + 2.3, a[1]]], [[0, 0], [1, 0], [1, 1], [0, 1]])
    }
    vitre(X - 40, fond, X + 40, fond); vitre(X - 40, fond, X - 40, Y - cote * 10); vitre(X + 40, fond, X + 40, Y)
    for (const dx of [-30, 0, 30]) bloque(X + dx, fond, 0.3)
  }
  // poteaux d'arrêt : mât, tête, plaque au nom de la station
  for (const [X, cote] of ARRETS) {
    const Y = cote < 0 ? 318 : 650
    boite(X, Y, 0, 0.09, 2.7, 0.09, '#e4e6e7')
    boite(X, Y, 2.7, 0.55, 0.55, 0.1, '#1d5fa8')
    boite(X, Y, 1.15, 0.45, 0.7, 0.08, '#f1f3f4')
    const [a, b] = [monde(X - 16, Y), monde(X + 16, Y)], h = sol(...a) + 2.05
    for (const [p, q] of [[a, b], [b, a]] as const) { // une face par sens, pour que le nom se lise des deux côtés
      const n = p === a ? 0.07 : -0.07, nx = -S * n, nz = C * n
      pose('liane_nom', [[p[0] + nx, h, p[1] + nz], [q[0] + nx, h, q[1] + nz], [q[0] + nx, h + 0.4, q[1] + nz], [p[0] + nx, h + 0.4, p[1] + nz]], [[0, 0], [1, 0], [1, 1], [0, 1]])
    }
    bloque(X, Y, 0.1)
  }
  // pergola en bois du trottoir nord
  for (const dx of [-50, 0, 50]) for (const Y of [272, 308]) { boite(1540 + dx, Y, 0, 0.16, 2.9, 0.16, '#7a5433'); bloque(1540 + dx, Y, 0.12) }
  for (const Y of [272, 308]) boite(1540, Y, 2.9, 5.4, 0.18, 0.16, '#7a5433')
  for (let dx = -50; dx <= 50; dx += 14) boite(1540 + dx, 290, 3.08, 0.1, 0.12, 2.3, '#8a6140')
  // bornes noires à tête blanche le long du quai sud, côté rond-point
  for (let X = 1360; X <= 1760; X += 36) {
    boite(X, 616, 0, 0.1, 1, 0.1, '#202326'); boite(X, 616, 1, 0.13, 0.12, 0.13, '#eef0f0'); bloque(X, 616, 0.1)
  }
  // à l'entrée : sens interdit et stationnement interdit « sauf bus »
  boite(1765, 642, 0, 0.09, 3.1, 0.09, '#54595d'); bloque(1765, 642, 0.1)
  for (const [y, c] of [[2.95, '#c4161c'], [2.1, '#1f4f9e']] as const) boite(1765, 642, y - 0.3, 0.08, 0.65, 0.65, c)
  boite(1767, 642, 2.9, 0.09, 0.14, 0.45, '#f4f6f8'); boite(1767, 642, 2.08, 0.09, 0.09, 0.62, '#c4161c')
  for (const y of [2.42, 1.55]) boite(1766, 642, y, 0.07, 0.18, 0.55, '#f4f6f8')
  return { mesh, obstacles, on: (x: number, z: number) => dansStation(sector.id, x, z) }
}
