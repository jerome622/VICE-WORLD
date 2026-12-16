// Giratoire n° 18, boulevard Eurvin / rue Framery : orthophoto IGN + Street View juin 2025.
// Disque d'enrobé au ras du sol cerclé de blanc, couronne de bacs carrés en bois à petits arbres, flèche bleue, place en enrobé rouge. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [1007.1 + u! / 20, 40.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [695, 682]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([480,480, 620,420, 760,400, 900,480, 930,620, 880,800, 740,880, 640,900, 540,820, 470,680]),
  poly([600,400, 640,200, 700,0, 790,0, 760,200, 900,480, 760,400]),
  poly([880,480, 1000,620, 1400,520, 1400,680, 880,830, 930,620]),
  poly([470,680, 540,820, 640,900, 200,1200, 0,1300, 0,930, 300,800]),
  poly([420,1000, 640,900, 740,880, 760,1400, 500,1400, 360,1150]),
]
const RAISED = [{ ring: poly([300,200, 350,220, 600,460, 480,480, 470,680, 300,800, 0,930, 0,780, 500,580]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([790,0, 900,0, 1000,300, 1100,480, 1400,400, 1400,520, 1000,620, 880,480]), h: 0.11, mat: 'trottoir' }, { ring: poly([880,830, 1400,680, 1400,850, 1000,950, 800,1000, 760,1400, 740,880]), h: 0.11, mat: 'trottoir' }]
const ZEBRAS: number[][] = [...stripes([668,362, 692,370, 715,377, 740,385, 765,392, 790,400, 815,408, 840,418, 868,432, 893,445], -0.1, 1), ...stripes([382,698, 395,722, 405,745, 415,770, 425,795, 435,822, 448,848, 460,872, 472,900, 485,925, 500,955, 512,985, 522,1015], 0.93, -0.37), ...stripes([510,1060, 535,1055, 560,1048, 585,1040], 0.25, 0.97), ...stripes([1150,590, 1165,615, 1178,640], 0.95, -0.3)]
const DOTS = poly([590,510, 615,498, 640,486, 665,478, 912,510, 910,540, 908,570, 905,600, 902,630, 590,858, 615,870, 640,885, 665,905, 680,935])
const PAINTED: P[][] = [poly([360,800, 440,840, 420,930, 340,900]), poly([0,1040, 100,1000, 120,1050, 0,1090])]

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
  for (const q of anneau(92, 100)) fill('peinture', q, 0.022)
  for (let i = 0; i < 9; i++) { // bacs carrés en bois et jeunes arbres
    const a = i / 9 * Math.PI * 2, [x, z] = pt(68, a)
    box(x, z, 0.42, 1, 0.82, 1, '#6e5434', a)
    for (const h of [0.08, 0.8]) box(x, z, h, 1.06, 0.07, 1.06, '#2c2e2f', a)
    box(x, z, 0.85, 0.86, 0.06, 0.86, '#4a3d29', a)
    if (i % 2) { post(x, z, 2.6, '#6a5a44', 0.08); for (let j = 0; j < 7; j++) boule(x + Math.cos(j * 2.4) * 0.45, z + Math.sin(j * 2.4) * 0.45, 2 + j * 0.2, 0.55, 0.45, ['#668a35', '#7f9f45'][j % 2]!, j) }
    else boule(x, z, 1, 0.8, 0.45, '#6b7c3a', i)
  }
  { const [x, z] = pt(98, 1.6); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.1); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.1) }
  cedez([[760,420, 0.3,-1], [440,870, -0.8,0.6], [920,760, 1,0.3]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[560,200, 1.2], [620,120, 1.1], [1000,500, 0.8], [760,1100, 1], [200,600, 1.3], [80,700, 1.3]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[760,330, -1.3], [330,760, 0.8], [940,900, 2.7]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.6]] as Array<[number, number, number]>,
  }
}

export const g18: Giratoire = { centre: at(C), rayon: 22, secteur: '1204_14141', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
