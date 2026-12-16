// Giratoire n° 41, Le Portel, rue du Fort / rue Gournay-Hédouin : orthophoto IGN + Street View juin 2025, avril 2023, juin 2019.
// Petit îlot rond à bordure portant deux pins parasols, quatre passages piétons, haies et murets des riverains. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-2298.0 + u! / 20, 1788.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [710, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([560,520, 720,470, 880,540, 930,700, 880,850, 720,930, 580,880, 500,720]),
  poly([780,0, 900,0, 800,300, 750,480, 640,500, 680,300]),
  poly([0,590, 300,590, 560,600, 500,760, 300,720, 0,720]),
  poly([880,620, 1100,720, 1400,900, 1400,1080, 1050,900, 900,820]),
  poly([580,850, 740,920, 780,1100, 900,1400, 740,1400, 640,1100]),
]
const RAISED = [{ ring: poly([0,470, 330,480, 600,380, 700,200, 780,0, 680,300, 640,500, 560,600, 300,590, 0,590]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([900,0, 1000,0, 880,300, 830,460, 950,600, 1400,800, 1400,900, 1100,720, 880,620, 880,540, 750,480, 800,300]), h: 0.11, mat: 'trottoir' }, { ring: poly([0,720, 300,720, 430,800, 420,900, 500,1000, 560,1150, 640,1400, 540,1400, 380,900, 300,830, 0,830]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([900,830, 1050,900, 1400,1080, 1400,1200, 1000,1050, 880,1100, 900,1400, 800,1400, 780,1100, 740,920]), h: 0.11, mat: 'trottoir' }]
const ZEBRAS: number[][] = [...stripes([620,455, 645,462, 672,470, 698,478], -0.35, 0.94), ...stripes([445,590, 448,618, 450,645], 1, 0), ...stripes([918,725, 908,752, 898,778, 888,805, 878,832], 0.93, 0.37), ...stripes([520,890, 535,915, 550,940, 565,965], 0.8, -0.6), ...stripes([700,1260, 725,1250, 750,1240], 0.35, 0.94)]
const DOTS = poly([745,490, 775,500, 805,515, 835,530, 515,760, 530,790, 545,815, 560,840, 640,910, 670,920, 700,928])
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
  relief([{ ring: Array.from({ length: 24 }, (_, i) => pt(52, i / 12 * Math.PI)), h: 0.2, mat: 'terre_battue' }])
  for (const q of anneau(72, 78)) fill('peinture', q, 0.022)
  for (const [du, h] of [[-14, 1.8], [18, 2.2]]) { const [x, z] = at([C[0]! + du!, C[1]!]); post(x, z, h!, '#5d4632', 0.18)
    for (let j = 0; j < 14; j++) boule(x + Math.cos(j * 2.4) * (0.3 + (j % 3) * 0.4), z + Math.sin(j * 2.4) * (0.3 + (j % 3) * 0.4), h! + (j % 4) * 0.16, 0.85, 0.45, ['#3c5a2a', '#4c6b32'][j % 2]!, j) }
  for (const [u1, v1, u2, v2] of [[960,90, 880,370], [1000,620, 1300,780], [80,860, 300,860]]) { const [ax, az] = at([u1!, v1!]), [bx, bz] = at([u2!, v2!]); for (let i = 0; i < 16; i++) boule(ax + (bx - ax) * i / 15, az + (bz - az) * i / 15, 0.8, 0.75, 0.75, i % 2 ? '#35562a' : '#42662f', i) }
  cedez([[700,480, 0,-1], [520,700, -1,0.1], [900,780, 0.9,0.5], [700,920, 0.1,1]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[200,200, 0.8], [1150,250, 0.9]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[560,420, -0.9], [960,640, 0.5], [440,860, 2.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.6]] as Array<[number, number, number]>,
  }
}

export const g41: Giratoire = { centre: at(C), rayon: 22, secteur: '1197_14137', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
