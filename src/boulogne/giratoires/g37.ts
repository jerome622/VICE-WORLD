// Giratoire n° 37, boulevard Montesquieu / rue d'Outreau : orthophoto IGN + Street View juin 2025.
// Grande pelouse ronde, rangées de jeunes arbres en fuseau et un grand conifère, bordure claire, flèche bleue, pistes cyclables rouges. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-295.3 + u! / 20, 1324.2 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [902, 895]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([640,380, 900,320, 1150,370, 1350,550, 1450,800, 1430,1050, 1280,1280, 1050,1420, 800,1440, 600,1360, 420,1150, 340,900, 380,620, 500,460]),
  poly([780,0, 1000,0, 1080,250, 1150,370, 900,320, 640,380, 760,200]),
  poly([0,480, 130,490, 450,520, 380,620, 340,780, 200,690, 0,660]),
  poly([1400,640, 1800,720, 1800,1020, 1430,1100, 1450,800]),
  poly([620,1360, 800,1440, 1050,1420, 850,1800, 580,1800]),
]
const RAISED = [{ ring: poly([1000,0, 1100,0, 1150,300, 1350,480, 1500,600, 1800,690, 1800,720, 1400,640, 1350,550, 1150,370, 1080,250]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([150,400, 220,400, 250,520, 130,490]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([0,700, 200,780, 330,1000, 450,1250, 560,1450, 580,1800, 500,1800, 450,1500, 300,1200, 150,900, 0,760]), h: 0.11, mat: 'trottoir_brique' }, { ring: poly([850,160, 940,160, 1000,310, 810,310]), h: 0.13, mat: 'bordure' }, { ring: poly([100,590, 230,600, 220,680, 90,650]), h: 0.13, mat: 'bordure' }, { ring: poly([680,1590, 750,1600, 700,1700, 640,1690]), h: 0.13, mat: 'bordure' }, { ring: poly([1465,830, 1690,900, 1690,990, 1440,1080]), h: 0.04, mat: 'trottoir_enrobe' }]
const ZEBRAS: number[][] = [...stripes([825,140, 820,160, 812,180, 805,200], 1, 0.3), ...stripes([968,140, 978,160, 985,180, 995,200], 0.95, -0.3), ...stripes([165,510, 163,530, 160,550, 158,575], 1, 0.1), ...stripes([125,650, 118,675, 108,700, 100,725], 0.95, 0.3), ...stripes([1760,735, 1760,760, 1760,790, 1760,815], 1, 0), ...stripes([590,1680, 612,1685, 635,1692], -0.25, 0.97), ...stripes([725,1735, 748,1748, 770,1760], -0.5, 0.86)]
const DOTS = poly([672,370, 700,362, 728,355, 755,350, 782,340, 1420,645, 1430,680, 1440,715, 1445,750, 1450,790, 340,810, 335,845, 332,880, 330,915, 860,1452, 890,1450, 920,1448, 950,1445, 980,1442, 1012,1440])
const PAINTED: P[][] = [poly([1430,650, 1720,740, 1700,800, 1450,730])]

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
  for (const q of anneau(408, 424)) fill('peinture', q, 0.022)
  for (const q of anneau(372, 392)) fill('bordure', q, 0.18)
  for (const [r1, r2, h] of [[300, 372, 0.22], [200, 300, 0.32], [100, 200, 0.42], [1, 100, 0.48]]) for (const q of anneau(r1!, r2!)) fill('herbe', q, h!)
  for (const [u, v] of [[700,690], [850,650], [980,660], [780,760], [920,750], [1100,780], [720,860], [870,860], [1010,830], [810,960], [950,950], [1100,950], [870,1070], [1010,1060], [760,1010], [1050,1180], [660,780]]) { // jeunes arbres en fuseau
    const [x, z] = at([u!, v!]); post(x, z, 1.6, '#5b4c3a', 0.12)
    for (let j = 0; j < 4; j++) boule(x, z, 1.5 + j * 0.62, 0.62 - j * 0.11, 0.55, j % 2 ? '#4d7534' : '#5c8840', j + u!)
  }
  for (const [u, v] of [[760,660], [790,720]]) { const [x, z] = at([u! - 180, v! + 230]); post(x, z, 3.4, '#5b4636', 0.3); for (let j = 0; j < 26; j++) boule(x + Math.cos(j * 2.4) * (j % 4) * 0.55, z + Math.sin(j * 2.4) * (j % 4) * 0.55, 3 + (j % 7) * 0.75, 1.3, 0.6, ['#2f4c2c', '#3c5c33', '#47693a'][j % 3]!, j) }
  { const [x, z] = pt(390, 1.45); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 0.12); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 0.12) }
  { const [x, z] = pt(390, -1.5); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 3.07); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 3.07) }
  { const [x, z] = pt(390, 0.0); post(x, z, 0.8); box(x, z, 1, 0.6, 0.6, 0.05, '#1f55a8', 1.57); box(x, z, 1, 0.36, 0.09, 0.07, '#f2f4f6', 1.57) }
  cedez([[700,350, -0.5,-0.9], [1450,780, 1,-0.1], [900,1440, 0,1], [350,850, -1,0]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[300,200, 1.6], [150,250, 1.5], [1300,200, 1.7], [1500,400, 1.6], [150,1100, 1.5], [200,1350, 1.6], [1400,1500, 1.7], [1600,1300, 1.5], [1150,1600, 1.6], [350,1550, 1.4]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[700,230, -1.2], [1480,620, -0.3], [520,1350, 2.4], [300,560, 0.8]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 18.6]] as Array<[number, number, number]>,
  }
}

export const g37: Giratoire = { centre: at(C), rayon: 22, secteur: '1201_14138', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
