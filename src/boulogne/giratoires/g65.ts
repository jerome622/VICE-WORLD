// Giratoire n° 65, Wimille, échangeur au-dessus de l'autoroute A16 : orthophoto IGN + Street View juin 2025, juillet 2019.
// Très grand anneau (diamètre ~118 m) enjambant l'autoroute, îlot en friche de chaque côté. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [3214.5 + u! / 20, -5097.2 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [1600, 1600]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  ...anneau(1060, 1200),
  poly([878,710, 628,508, 508,628, 710,878]),
  poly([2490,878, 2692,628, 2572,508, 2322,710]),
  poly([2702,1915, 3023,1937, 3053,1770, 2743,1681]),
  poly([650,2242, 427,2473, 536,2604, 803,2424]),
]
const RAISED = [{ ring: poly([768,714, 714,768, 631,631]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([2486,768, 2432,714, 2569,631]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([2790,1848, 2803,1774, 2949,1838]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([645,2352, 694,2410, 551,2481]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = []
const DOTS = poly([716,800, 736,778, 757,757, 778,736, 800,716, 2400,716, 2422,736, 2443,757, 2464,778, 2484,800, 2783,1748, 2779,1778, 2774,1807, 2768,1836, 2762,1865, 726,2411, 706,2389, 687,2366, 668,2343, 650,2320])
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
  for (const q of anneau(1042, 1056)) fill('bordure', q, 0.16)
  for (const q of anneau(1064, 1070)) fill('peinture', q, 0.022)
  for (const a0 of [-2.55, 0.75]) for (let i = 0; i < 170; i++) { const d = [300, 1000][0]! + ((i * 0.618) % 1) * ([300, 1000][1]! - [300, 1000][0]!), a = a0 - 0.7 + ((i * 0.381) % 1) * 1.4; const [x, z] = pt(d, a); boule(x, z, 0.7 + (i % 3) * 0.3, 2.6, 1.6, ['#2f4c2c', '#3c5c33', '#47693a'][i % 3]!, i) }
  cedez([[944,566, -0.71,-0.71], [2634,944, 0.71,-0.71], [2731,2071, 0.98,0.17], [512,2164, -0.77,0.64]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1156,325, -2.36], [2875,1156, -0.79], [2695,2389, 0.17], [291,1932, 2.44]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g65: Giratoire = { centre: at(C), rayon: 0, secteur: '1209_14151', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
