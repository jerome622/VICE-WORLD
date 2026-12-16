// Giratoire n° 50, Saint-Martin-Boulogne, zone du Mont Joie : orthophoto IGN + Street View juin 2025, août 2025.
// Îlot plat de terre et graviers cerclé de blanc, flèches bleues, chaussée fissurée. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [2932.2 + u! / 20, -564.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1020,700, 996,822, 926,926, 822,996, 700,1020, 578,996, 474,926, 404,822, 380,700, 404,578, 474,474, 578,404, 700,380, 822,404, 926,474, 996,578]),
  poly([527,479, 235,345, 160,475, 422,661]),
  poly([857,468, 894,148, 747,117, 651,424]),
  poly([908,888, 1219,969, 1271,828, 980,690]),
  poly([531,924, 477,1241, 622,1280, 734,978]),
]
const RAISED = [{ ring: poly([429,500, 391,565, 276,455]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([807,380, 732,364, 802,221]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1002,850, 1028,779, 1160,868]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([577,1014, 650,1033, 573,1173]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([302,530, 315,508, 328,485, 341,462, 354,440], -0.87, -0.50), ...stripes([1122,798, 1113,823, 1104,847, 1095,872, 1086,896], 0.94, 0.34)]
const DOTS = poly([405,597, 416,570, 430,544, 446,519, 464,496, 707,388, 736,390, 765,395, 793,402, 821,412, 1008,750, 1002,779, 993,807, 982,834, 968,859, 677,1011, 648,1008, 619,1001, 591,992, 564,981])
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
  for (const q of anneau(150, 160)) fill('peinture', q, 0.03)
  for (const q of anneau(1, 150)) fill('terre_battue', q, 0.06)
  { const [x, z] = at(C); for (let i = 0; i < 30; i++) { const d = 1 + Math.sqrt((i + 0.5) / 30) * 5, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.1 + (i % 4) * 0.04, 0.35, 0.15, ['#8a8468', '#77745c'][i % ['#8a8468', '#77745c'].length]!, i) } }
  { const [x, z] = pt(185, -2.6179938779914944); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 4.19); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 4.19) }
  { const [x, z] = pt(185, 0.3490658503988659); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.22); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.22) }
  { const [x, z] = pt(185, 1.8325957145940461); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.26); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.26) }
  cedez([[446,466, -0.87,-0.50], [844,386, 0.21,-0.98], [991,886, 0.94,0.34], [540,1006, -0.26,0.97]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[436,311, -2.62], [988,329, -1.36], [1028,1037, 0.35], [393,1056, 1.83]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g50: Giratoire = { centre: at(C), rayon: 23, secteur: '1208_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
