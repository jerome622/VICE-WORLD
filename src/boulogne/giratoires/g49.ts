// Giratoire n° 49, Saint-Martin-Boulogne, D96 / rue de Marlborough : orthophoto IGN + Street View juin 2025.
// Mini-giratoire : petite pastille rouge à plat, cédez-le-passage, haies des jardins. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [1836.7 + u! / 20, -647.3 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([890,700, 876,773, 834,834, 773,876, 700,890, 627,876, 566,834, 524,773, 510,700, 524,627, 566,566, 627,524, 700,510, 773,524, 834,566, 876,627]),
  poly([781,554, 696,244, 548,270, 574,590]),
  poly([689,867, 897,1112, 1020,1026, 861,746]),
  poly([536,732, 353,997, 468,1093, 697,867]),
]
const RAISED = [{ ring: poly([702,492, 627,505, 637,345]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([786,890, 849,846, 906,995]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([539,833, 597,881, 469,976]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([633,531, 651,525, 668,521, 686,519, 705,518, 832,825, 819,838, 804,849, 789,859, 773,867, 613,860, 598,850, 583,839, 570,827, 558,813])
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
  for (const q of anneau(1, 62)) fill('pave_rouge', q, 0.05)
  for (const q of anneau(62, 70)) fill('peinture', q, 0.052)
  for (const [u, v] of [[900,620], [950,700], [520,820], [480,760]]) { const [x, z] = at([u!, v!]); for (let i = 0; i < 8; i++) boule(x + (i % 4 - 1.5) * 0.6, z + Math.floor(i / 4) * 0.6, 0.7, 0.6, 0.7, i % 2 ? '#35562a' : '#42662f', i) }
  cedez([[710,485, -0.17,-0.98], [782,899, 0.57,0.82], [529,831, -0.64,0.77]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[792,373, -1.75], [754,1036, 0.96], [390,839, 2.27]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g49: Giratoire = { centre: at(C), rayon: 17, secteur: '1206_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
