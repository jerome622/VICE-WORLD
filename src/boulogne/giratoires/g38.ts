// Giratoire n° 38, Le Portel, rue des Canadiens / D236 : orthophoto IGN + Street View juin 2025 et avril 2023.
// Couronne de petits pavés, disque d'enrobé, grand pot noir planté au centre, mâts bleus, massifs taillés. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-1352.7 + u! / 20, 1242.3 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [773, 768]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([620,520, 780,490, 940,560, 1000,740, 950,900, 800,980, 620,940, 520,800, 500,640]),
  poly([250,0, 380,0, 520,330, 640,500, 520,620, 450,420, 330,200]),
  poly([940,560, 1100,540, 1400,380, 1400,520, 1000,720]),
  poly([520,800, 620,940, 250,1150, 0,1300, 0,1100, 300,950]),
  poly([800,980, 950,920, 1080,1200, 1150,1400, 920,1400, 860,1150]),
]
const RAISED = [{ ring: poly([380,0, 560,0, 540,300, 660,420, 900,480, 1000,560, 940,560, 780,490, 640,500, 520,330]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([430,650, 500,520, 470,450, 380,520, 300,700, 250,850, 130,950, 0,1000, 0,1100, 300,950, 430,830]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([950,900, 1100,780, 1400,620, 1400,800, 1100,1000, 1080,1200, 950,920]), h: 0.11, mat: 'trottoir' }, { ring: poly([430,1000, 620,940, 800,980, 860,1150, 700,1200, 450,1100]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([730,470, 790,480, 750,500]), h: 0.12, mat: 'bordure' }, { ring: poly([960,620, 1050,640, 990,700]), h: 0.12, mat: 'bordure' }, { ring: poly([500,850, 545,800, 570,900]), h: 0.12, mat: 'bordure' }]
const ZEBRAS: number[][] = [...stripes([338,95, 345,120, 355,145, 365,170, 372,195, 380,220], 0.95, -0.3), ...stripes([590,425, 615,418, 640,410], 0.3, 0.95), ...stripes([1120,510, 1135,540, 1148,568], 0.9, -0.45), ...stripes([305,950, 320,972, 335,995, 350,1018, 365,1040], 0.82, -0.57), ...stripes([780,1010, 805,1000, 830,990], 0.35, 0.94)]
const DOTS = poly([905,560, 925,590, 940,620, 955,650, 555,845, 580,870, 605,890, 630,910, 790,950, 815,935])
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
  for (const q of anneau(72, 126)) fill('paves', q, 0.085)
  for (const q of anneau(126, 134)) fill('bordure', q, 0.06)
  { const [x, z] = at(C); box(x, z, 0.55, 1.1, 0.95, 1.1, '#26282a', 0.3); box(x, z, 1.05, 1.3, 0.1, 1.3, '#1b1d1f', 0.3)
    for (let i = 0; i < 18; i++) boule(x + Math.cos(i * 2.4) * 0.45, z + Math.sin(i * 2.4) * 0.45, 1.2 + (i % 5) * 0.16, 0.45, 0.35, ['#4f7232', '#678a3e'][i % 2]!, i) }
  for (const [u, v] of [[430,600], [380,720], [320,850], [1100,620], [1200,580], [950,1000], [480,330]]) { const [x, z] = at([u!, v!]); for (let i = 0; i < 9; i++) boule(x + (i % 3 - 1) * 0.6, z + (Math.floor(i / 3) - 1) * 0.6, 0.45, 0.55, 0.4, ['#3f5e2c', '#4f7036'][i % 2]!, i) }
  for (const [u, v] of [[470,520], [440,880], [1060,720], [900,460]]) { const [x, z] = at([u!, v!]); post(x, z, 7.5, '#2f5ea8', 0.18); box(x, z, 7.5, 2.6, 0.14, 0.14, '#2f5ea8', 0.6); for (const s of [-1.3, 1.3]) box(x + Math.cos(0.6) * s, z - Math.sin(0.6) * s, 7.35, 0.6, 0.2, 0.35, '#c8ccd0', 0.6) }
  cedez([[780,470, 0,-1], [1000,680, 1,-0.3], [540,880, -0.7,0.7], [860,980, 0.4,1]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[150,300, 1], [250,120, 1.1], [1200,900, 0.9]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[540,480, -0.9], [960,540, 0.8], [520,950, 2.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 0.8]] as Array<[number, number, number]>,
  }
}

export const g38: Giratoire = { centre: at(C), rayon: 22, secteur: '1199_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
