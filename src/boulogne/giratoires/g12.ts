// Giratoire n° 12, « Albert » : rue Jules Baudelocque / rue Bertulphe Gosselin / allée Pierre Vasseur : orthophoto IGN + Street View juin 2025.
// Petit îlot surélevé à bordure claire avec flèche bleue et potelets, goutte peinte au nord, voitures en épi sur les côtés. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [230.1 + u! / 20, -616.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [697, 695]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([380,0, 500,0, 640,330, 700,440, 850,450, 950,600, 1000,720, 900,800, 860,880, 800,850, 560,780, 420,760, 390,640, 470,520, 540,450, 500,330]),
  poly([420,760, 560,780, 300,880, 0,960, 0,880, 300,820]),
  poly([950,640, 1100,740, 1400,850, 1400,960, 1100,860, 900,800]),
  poly([800,850, 900,800, 970,980, 1150,1400, 1020,1400, 870,1050]),
]
const RAISED = [
  { ring: poly([270,0, 380,0, 500,330, 540,450, 470,520, 390,640, 340,620, 440,470]), h: 0.12, mat: 'trottoir' },
  { ring: poly([500,0, 580,0, 700,440, 640,330]), h: 0.12, mat: 'trottoir' },
  { ring: poly([700,440, 880,420, 960,520, 1030,660, 1150,720, 1100,740, 950,640, 850,450]), h: 0.12, mat: 'trottoir' },
  { ring: poly([420,760, 800,850, 870,1050, 1020,1400, 940,1400, 800,1080, 700,900, 300,880]), h: 0.12, mat: 'trottoir' },
  { ring: poly([860,880, 900,800, 1100,860, 1400,960, 1400,1100, 1100,1000, 970,980]), h: 0.12, mat: 'trottoir' },
]
const ZEBRAS: number[][] = [...stripes([1140,775, 1150,800, 1155,825, 1160,850], 0.95, -0.3), ...stripes([915,1100, 940,1090, 962,1078, 982,1062], 0.4, 0.9), ...stripes([430,800, 440,830, 450,860], 0.95, -0.3)]
const DOTS = poly([545,420, 565,412, 585,405, 605,398, 625,390, 860,908, 875,895, 890,884, 572,462, 565,490])
const PAINTED: P[][] = [poly([668,566, 700,578, 722,642, 670,645, 645,610])]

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
  for (const q of anneau(44, 54)) fill('bordure', q, 0.16)
  for (const q of anneau(1, 44)) fill('paves', q, 0.17)
  { const [x, z] = pt(34, 1.6); fleche(x, z, 1.6, 1.5) }
  for (const [u, v] of [[678,645], [725,668]]) { const [x, z] = at([u!, v!]); post(x, z, 1.6, '#23262a', 0.09); box(x, z, 1.75, 0.45, 0.45, 0.05, '#33373b', 0.5) }
  cedez([[545,450, -0.4,-1], [880,900, 0.5,1]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: ([] as number[][]).map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,420, -0.3], [940,620, 2.8], [760,930, 3.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.4]] as Array<[number, number, number]>,
  }
}

export const g12: Giratoire = { centre: at(C), rayon: 22, secteur: '1203_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
