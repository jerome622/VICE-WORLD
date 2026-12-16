// Giratoire n° 70, Wimille, D96 / D237E3 : orthophoto IGN + Street View juin 2025.
// Pelouse sèche ronde, îlots enherbés et pavés, pistes cyclables, panneaux. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [1580.8 + u! / 20, -1651.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1157,800, 1130,937, 1052,1052, 937,1130, 800,1157, 663,1130, 548,1052, 470,937, 443,800, 470,663, 548,548, 663,470, 800,443, 937,470, 1052,548, 1130,663]),
  poly([910,511, 914,191, 794,180, 742,497]),
  poly([1069,649, 1279,406, 1194,321, 951,531]),
  poly([974,1055, 1234,1243, 1311,1151, 1082,927]),
  poly([561,995, 397,1271, 495,1340, 698,1091]),
  poly([522,666, 203,634, 182,752, 493,831]),
]
const RAISED = [{ ring: poly([870,433, 795,426, 846,275]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1090,564, 1036,510, 1173,427]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1061,1068, 1109,1010, 1204,1139]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([556,1083, 618,1127, 498,1232]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([440,698, 427,773, 281,708]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([802,331, 828,334, 854,336, 880,338], 0.09, -1.00), ...stripes([1183,1070, 1166,1090, 1149,1110, 1133,1130], 0.77, 0.64), ...stripes([564,1205, 543,1190, 521,1175, 500,1160], -0.57, 0.82)]
const DOTS = poly([772,452, 801,451, 830,452, 859,456, 888,462, 1002,515, 1025,533, 1047,553, 1067,575, 1085,598, 1101,976, 1085,1001, 1067,1024, 1048,1046, 1026,1066, 650,1115, 625,1102, 600,1086, 577,1068, 555,1048, 451,798, 452,768, 456,739, 463,711, 471,683])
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
  for (const q of anneau(218, 225)) fill('peinture', q, 0.022)
  for (const q of anneau(200, 210)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[139, 200, 0.14], [69, 139, 0.24], [1, 69, 0.30]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const q of anneau(1, 150)) fill('terre_battue', q, 0.34)
  for (const [u, v] of [[1180,420]]) { const [x, z] = at([u!, v!]); post(x, z, 3.2, '#3d5a45', 0.14); for (let i = 0; i < 4; i++) box(x, z, 3.1 - i * 0.36, 1.6, 0.3, 0.05, i % 2 ? '#e8e9e4' : '#4f8a62', (u! % 5) / 5) }
  { const [x, z] = pt(228, -1.4835298641951802); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.05); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.05) }
  { const [x, z] = pt(228, 2.181661564992912); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -0.61); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -0.61) }
  cedez([[916,436, 0.09,-1.00], [1123,595, 0.71,-0.71], [1032,1103, 0.77,0.64], [518,1058, -0.57,0.82], [447,653, -0.98,-0.17]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[1059,364, -1.48], [1279,633, -0.79], [1008,1262, 0.70], [358,1047, 2.18], [389,504, 3.32]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g70: Giratoire = { centre: at(C), rayon: 25, secteur: '1205_14144', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
