// Giratoire n° 44, Outreau, rue de l'Europe / D235 : orthophoto IGN + Street View juin 2025.
// Couronne de petits pavés, massif fleuri, petite tour métallique en treillis, flèche bleue. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1071.9 + u! / 20, 2266.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [705, 690]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([940,690, 922,780, 871,856, 795,907, 705,925, 615,907, 539,856, 488,780, 470,690, 488,600, 539,524, 615,473, 705,455, 795,473, 871,524, 922,600]),
  poly([599,524, 131,284, 66,396, 508,681]),
  poly([880,599, 1160,154, 1053,79, 731,494]),
  poly([731,886, 1053,1301, 1160,1226, 880,781]),
  poly([572,835, 461,1349, 587,1383, 748,883]),
]
const RAISED = [{ ring: poly([498,548, 478,582, 419,525]), h: 0.12, mat: 'bordure' }]
const ZEBRAS: number[][] = [...stripes([393,570, 406,548, 419,525, 432,502, 445,480], -0.87, -0.50), ...stripes([852,390, 873,405, 894,420, 916,435, 937,450], 0.57, -0.82), ...stripes([937,930, 916,945, 894,960, 873,975, 852,990], 0.57, 0.82), ...stripes([670,1022, 645,1015, 620,1009, 594,1002, 569,995], -0.26, 0.97)]
const DOTS = poly([490,618, 498,597, 508,576, 521,557, 535,540, 796,482, 816,492, 835,504, 853,518, 870,534, 870,846, 853,862, 835,876, 816,888, 796,898, 691,917, 668,914, 646,909, 625,902, 604,893])
const PAINTED: P[][] = []

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box, board }: Pinceau) {
  for (const zone of CHAUSSEE) fill('asphalte', zone, 0.008)
  relief(RAISED)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.3)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  const post = (x: number, z: number, h: number, tone = '#5d646a', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  const cedez = (list: number[][]) => { for (const [u, v, nx, nz] of list) {
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  } }
  const fleche = (x: number, z: number, turn: number, up = 1.6) => {
    post(x, z, up)
    for (const roll of [0, 1]) box(x, z, up, roll ? 0.5 : 0.7, roll ? 0.7 : 0.5, 0.05, '#1f55a8', turn)
    box(x, z, up, 0.45, 0.1, 0.07, '#f2f4f6', turn)
  }
  const mats = (list: number[][], h: number, tone: string) => { for (const [u, v, turn] of list) {
    const [x, z] = at([u!, v!])
    post(x, z, h, '#2e3236', 0.12)
    for (let i = 0; i < 3; i++) box(x, z, h - 0.15 - i * 0.34, 1.4, 0.28, 0.05, tone, turn!)
  } }
  const barriere = (list: number[][], h = 1) => { for (const [x1, y1, x2, y2] of list) {
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 2), turn = Math.atan2(-(bz - az), bx - ax)
    for (const k of [0.55, 1]) box((ax + bx) / 2, (az + bz) / 2, h * k, l, 0.07, 0.07, h > 1.05 ? '#7a5f40' : '#2b2f33', turn)
    for (let j = 0; j <= n; j++) post(ax + (bx - ax) * j / n, az + (bz - az) * j / n, h + 0.05, h > 1.05 ? '#7a5f40' : '#2b2f33', h > 1.05 ? 0.14 : 0.08)
  } }
  const boule = (x: number, z: number, up: number, w: number, h: number, tone: string, t = 0) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, t, tone])
  for (const q of anneau(72, 116)) fill('paves', q, 0.09)
  for (const q of anneau(66, 72)) fill('bordure', q, 0.28)
  for (const q of anneau(1, 66)) fill('terre_battue', q, 0.3)
  { const [x, z] = at(C); for (let i = 0; i < 60; i++) { const d = Math.sqrt((i + 0.5) / 60) * 2.9, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.42, 0.45, 0.28, ['#4f7036', '#d0b23a', '#8c6a34'][i % 3]!, i) }
    for (let k = 0; k < 6; k++) { const demi = 1 - k * 0.15, h = 0.4 + k * 0.85
      for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) box(x + sx! * demi, z + sz! * demi, h + 0.42, 0.09, 0.9, 0.09, '#7a4a34')
      for (const s of [-1, 1]) { box(x, z + s * demi, h, demi * 2, 0.07, 0.07, '#7a4a34'); box(x + s * demi, z, h, 0.07, 0.07, demi * 2, '#7a4a34') } }
    post(x, z, 7, '#7a4a34', 0.08) }
  { const [x, z] = pt(108, 1.9); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.33); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.33) }
  cedez([[514,514, -0.87,-0.50], [897,515, 0.57,-0.82], [804,930, 0.57,0.82], [585,920, -0.26,0.97]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[200,250, 0.8], [1150,800, 1.2], [1200,900, 1.1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,380, -1.3], [990,520, -0.3], [870,1000, 1.1], [430,850, 2.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 3.3]] as Array<[number, number, number]>,
  }
}

export const g44: Giratoire = { centre: at(C), rayon: 22, secteur: '1200_14136', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
