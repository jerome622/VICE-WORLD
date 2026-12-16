// Giratoire n° 2, rue du Chemin Vert / D96E1 (limite de Wimille) : orthophoto IGN + Street View juin 2025 (moitié sud dans l'ombre).
// Île plantée de palmiers et d'arbustes, couronne enrobée brune, ligne blanche, flèches bleues. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [937.6 + u! / 20, -1474.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [700, 705]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 40 }, (_, i): P[] => [pt(r1, i / 20 * Math.PI), pt(r2, i / 20 * Math.PI), pt(r2, (i + 1) / 20 * Math.PI), pt(r1, (i + 1) / 20 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,430, 700,390, 880,450, 1000,560, 1050,700, 1000,880, 880,1000, 700,1050, 520,980, 420,820, 420,620]),
  poly([180,0, 330,0, 620,330, 700,390, 520,430, 470,330]),
  poly([1000,200, 1150,230, 1080,380, 1000,560, 880,450, 940,330]),
  poly([1050,500, 1200,520, 1400,620, 1400,760, 1200,700, 1040,760]),
  poly([420,820, 520,980, 700,1400, 500,1400, 360,1000, 330,900]),
  poly([880,1000, 1000,880, 1300,1150, 1400,1300, 1200,1400]),
]
const RAISED = [
  { ring: poly([330,0, 700,0, 940,240, 880,450, 700,390, 620,330]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([0,0, 180,0, 470,330, 520,430, 420,620, 400,800, 330,900, 290,900, 380,600, 420,400, 250,220, 0,160]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([1150,230, 1400,360, 1400,620, 1200,520, 1050,500, 1080,380]), h: 0.12, mat: 'trottoir' },
  { ring: poly([1040,760, 1200,700, 1400,760, 1400,1300, 1300,1150, 1000,880]), h: 0.12, mat: 'herbe' },
  { ring: poly([0,900, 330,900, 360,1000, 500,1400, 0,1400]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([520,980, 700,1050, 880,1000, 1200,1400, 700,1400]), h: 0.12, mat: 'trottoir_enrobe' },
]
const ZEBRAS = [
  ...stripes([490,305, 510,290, 530,277], 0.6, 0.8), ...stripes([1045,305, 1068,312, 1092,320, 1116,328, 1140,336, 1165,346], -0.3, 0.95),
  ...stripes([1210,510, 1202,532, 1194,554, 1186,576, 1178,598], 0.93, 0.36), ...stripes([362,908, 378,930, 394,952, 410,975, 428,998], 0.8, -0.6),
]
const DOTS = poly([1128,400, 1115,420, 1102,440, 1090,460, 1075,478, 1060,500, 498,915, 505,930, 530,440, 505,455])
const PAINTED = [poly([455,865, 500,925, 400,930]), poly([505,385, 560,430, 525,445])]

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
  for (const q of anneau(130, 170)) fill('trottoir_enrobe', q, 0.1)
  for (const q of anneau(122, 132)) fill('bordure', q, 0.2)
  for (const q of anneau(2, 124)) fill('herbe', q, 0.2)
  for (const q of anneau(186, 192)) fill('peinture', q, 0.022)
  const boule = (x: number, z: number, up: number, w: number, h: number, tone: string, t: number) => (mesh.blobs ??= []).push([x, y(x, z, up), z, w, h, w, t, tone])
  for (let i = 0; i < 26; i++) { const [x, z] = pt(Math.sqrt((i + 0.5) / 26) * 108, i * 2.4); boule(x, z, 0.55, 0.9 + (i % 4) * 0.3, 0.6 + (i % 3) * 0.3, ['#3f5f2a', '#567a34', '#6b8a3c', '#4a6b2c'][i % 4]!, i) }
  for (const [r, a, h] of [[20, 0.4, 1.7], [60, 3.6, 1.3], [70, 1.9, 1.1], [55, 5.4, 1.5]]) { // palmiers
    const [x, z] = pt(r!, a!)
    post(x, z, h!, '#6b573c', 0.32)
    for (let k = 0; k < 9; k++) { const t = k * 0.7; boule(x + Math.cos(t) * 0.55, z + Math.sin(t) * 0.55, h! + 0.25 - (k % 3) * 0.14, 1.15, 0.14, '#62823a', t) }
  }
  for (const a of [-2.3, -0.5, 0.9, 2.5]) { const [x, z] = pt(116, a); fleche(x, z, Math.atan2(Math.cos(a), Math.sin(a)), 1.2) }
  barriere([])
  cedez([[540,400, -0.5,-1], [1130,420, 1,-0.3], [470,940, -1,0.6], [960,980, 0.8,0.8]])
  mats([[330,930, 0.8], [1090,230, 0.2]], 3.2, '#2f7d52')
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[200,300, 1.1], [260,500, 1.1], [200,800, 1.2], [1170,900, 1.1], [1280,1040, 1], [1330,800, 1.2], [330,160, 0.9]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[420,380, 0.8], [940,300, 1.8], [1100,830, 3.4], [430,1100, -0.4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 6]] as Array<[number, number, number]>,
  }
}

export const g2: Giratoire = { centre: at(C), rayon: 30, secteur: '1204_14144', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
