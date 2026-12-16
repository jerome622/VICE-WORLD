// Giratoire n° 62, Wimereux, D940 / avenue Foch : orthophoto IGN + Street View mai 2025, juillet 2019.
// Pelouse ronde autour d'un monument de pierre à bassin, potelets, îlots en pavés. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [204.6 + u! / 20, -4046.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 800]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([1190,800, 1160,949, 1076,1076, 949,1160, 800,1190, 651,1160, 524,1076, 440,949, 410,800, 440,651, 524,524, 651,440, 800,410, 949,440, 1076,524, 1160,651]),
  poly([837,443, 706,149, 514,208, 570,525]),
  poly([1104,610, 1255,325, 1091,210, 875,449]),
  poly([1054,1053, 1365,1136, 1440,951, 1158,794]),
  poly([626,1114, 633,1436, 832,1457, 905,1143]),
  poly([465,672, 147,723, 154,923, 475,951]),
]
const RAISED = [{ ring: poly([718,402, 645,424, 636,264]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1063,490, 1001,446, 1121,341]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([1161,987, 1190,916, 1319,1010]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([720,1199, 795,1207, 741,1357]), h: 0.12, mat: 'trottoir_enrobe' }, { ring: poly([394,776, 397,852, 240,820]), h: 0.12, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([579,345, 604,337, 629,329, 654,322, 679,314, 704,307, 728,299], -0.29, -0.96), ...stripes([1023,346, 1044,361, 1065,376, 1087,390, 1108,405, 1129,420, 1151,435], 0.57, -0.82), ...stripes([1293,915, 1283,939, 1273,963, 1264,987, 1254,1011, 1244,1036, 1234,1060], 0.93, 0.37)]
const DOTS = poly([634,456, 661,444, 688,435, 717,427, 746,422, 969,457, 994,471, 1019,487, 1043,505, 1064,524, 1172,887, 1164,915, 1154,943, 1142,970, 1128,996, 819,1182, 789,1182, 760,1180, 731,1176, 702,1169, 425,872, 420,843, 418,813, 418,784, 421,755])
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
  for (const q of anneau(223, 230)) fill('peinture', q, 0.022)
  for (const q of anneau(205, 215)) fill('bordure', q, 0.14)
  for (const [r1, r2, h] of [[142, 205, 0.18], [71, 142, 0.32], [1, 71, 0.40]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const q of anneau(60, 120)) fill('paves', q, 0.45)
  { const [x, z] = at(C)
    for (let i = 0; i < 20; i++) { const a = i * 0.314; box(x + Math.cos(a) * 3, z + Math.sin(a) * 3, 0.65, 1, 0.5, 0.35, '#c9c3b2', -a - 1.57) }
    box(x, z, 0.8, 1.6, 0.8, 1.6, '#cfc9b8', 0.4); box(x, z, 2.2, 0.55, 2.2, 0.55, '#d8d2c2', 0.4); box(x, z, 3.45, 0.9, 0.3, 0.9, '#bfb8a6', 0.4) }
  { const [x, z] = at(C); for (let i = 0; i < 30; i++) { const d = 4 + Math.sqrt((i + 0.5) / 30) * 5, a = i * 2.39996; boule(x + Math.cos(a) * d, z + Math.sin(a) * d, 0.45 + (i % 4) * 0.15, 0.7, 0.5, ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'][i % ['#2f4c2c', '#3c5c33', '#47693a', '#587a3c'].length]!, i) } }
  { const [x, z] = pt(232, -1.8675022996339325); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.44); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.44) }
  { const [x, z] = pt(232, 0.3839724354387525); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.19); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.19) }
  { const [x, z] = pt(232, 3.1066860685499065); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', -1.54); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', -1.54) }
  cedez([[768,386, -0.29,-0.96], [1106,520, 0.57,-0.82], [1142,1036, 0.93,0.37], [668,1193, -0.10,0.99], [392,724, -1.00,0.03]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[882,266, -1.87], [1271,536, -0.96], [1163,1200, 0.38], [516,1259, 1.68], [306,582, 3.11]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [] as Array<[number, number, number]>,
  }
}

export const g62: Giratoire = { centre: at(C), rayon: 27, secteur: '1202_14149', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
