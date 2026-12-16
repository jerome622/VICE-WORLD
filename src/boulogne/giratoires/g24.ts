// Giratoire n° 24, rue Jacques Monod / rue François Boulenger (lycée, hôpital) : orthophoto IGN + Street View juin 2025.
// Grand îlot engazonné et boisé, bordure en pierre et tour d'enrobé rouge, branches en pente, panneaux, haut mât. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [1895.4 + u! / 20, 370.7 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [890, 888]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([520,540, 720,440, 1000,440, 1200,600, 1370,750, 1360,1000, 1250,1200, 1000,1340, 800,1330, 620,1200, 480,1040, 430,880, 450,680]),
  poly([0,80, 0,330, 300,460, 470,620, 640,470, 520,400, 200,220]),
  poly([1000,440, 1150,480, 1800,560, 1800,800, 1550,860, 1330,760]),
  poly([1250,1200, 1360,1000, 1560,900, 1400,1100, 1260,1260]),
  poly([850,1330, 1000,1340, 1220,1300, 1240,1500, 1400,1800, 1150,1800, 980,1480]),
  poly([430,880, 480,1040, 620,1200, 300,1280, 0,1350, 0,1200, 200,1100]),
]
const RAISED = [{ ring: poly([200,480, 330,520, 420,640, 430,780, 420,900, 330,1020, 200,1100, 200,1040, 340,960, 400,860, 400,700, 340,580]), h: 0.12, mat: 'trottoir' }, { ring: poly([0,0, 400,0, 500,100, 640,300, 1000,420, 1800,520, 1800,560, 1150,480, 1000,440, 720,440, 520,400, 200,220, 0,80]), h: 0.12, mat: 'trottoir' }, { ring: poly([1560,900, 1800,780, 1800,850, 1560,960, 1420,1120, 1260,1260, 1220,1300, 1250,1200, 1400,1100]), h: 0.12, mat: 'trottoir_brique' }, { ring: poly([1240,1300, 1300,1500, 1450,1700, 1500,1800, 1400,1800, 1240,1500, 1220,1300]), h: 0.12, mat: 'trottoir' }, { ring: poly([820,1340, 940,1500, 1050,1650, 1120,1800, 950,1800, 1000,1600, 900,1450, 620,1200, 800,1330]), h: 0.12, mat: 'trottoir' }]
const ZEBRAS: number[][] = [...stripes([478,308, 472,328, 466,348, 455,385, 448,405, 442,425, 436,442], 0.95, 0.3), ...stripes([350,540, 368,525, 385,510, 402,497, 418,485, 432,475], 0.55, 0.83), ...stripes([1420,570, 1420,595, 1550,590, 1550,615, 1550,640, 1550,662], 0, 1), ...stripes([1125,1425, 1148,1422, 1170,1420, 1192,1418], 0.1, 1), ...stripes([980,1500, 998,1485, 1018,1468, 1040,1455], 0.55, 0.83)]
const DOTS = poly([505,630, 495,655, 485,680, 475,705, 1105,625, 1135,630, 1165,635, 1190,640, 720,1218, 750,1217, 780,1216, 815,1215, 1108,1310, 1135,1295, 1160,1280, 1192,1250, 1215,1232])
const PAINTED: P[][] = [poly([600,500, 665,515, 630,540]), poly([465,1020, 505,1070, 450,1050])]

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
  for (const q of anneau(298, 322)) fill('trottoir_brique', q, 0.09)
  for (const q of anneau(286, 298)) fill('bordure', q, 0.2)
  for (const q of anneau(250, 286)) fill('herbe', q, 0.24)
  for (const q of anneau(180, 250)) fill('herbe', q, 0.34)
  for (const q of anneau(1, 180)) fill('herbe', q, 0.45)
  for (const [u, v] of [[780,760], [900,700], [1010,790], [1040,930], [930,960], [820,900], [720,880], [880,840], [960,1060], [840,1050], [780,640], [1070,700], [720,760], [980,620]]) { // bouquets de pins
    const [x, z] = at([u!, v!]), s = 1 + ((u! + v!) % 5) / 10
    for (let j = 0; j < 3; j++) boule(x + Math.cos(j * 2.4) * 1.1, z + Math.sin(j * 2.4) * 1.1, 0.7 * s, 1.5, 0.9, ['#3b5c32', '#46693a', '#547542'][(j + u!) % 3]!, j) // sous-bois
  }
  for (const [u, v] of [[1030,1330], [1500,720]]) { const [x, z] = at([u!, v!]); post(x, z, 10, '#55595d', 0.2); box(x, z, 10, 0.9, 0.4, 0.5, '#3a3e42') }
  cedez([[520,500, -0.8,-0.7], [1250,620, 0.6,-0.8], [640,1250, -0.6,0.8], [1270,1240, 0.8,0.7]])
  void y; void mesh; void fleche; void mats; void barriere; void cedez
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[900,200, 1.2], [1300,300, 1.5], [200,800, 0.8], [350,1450, 1.6], [650,1550, 1.5], [1350,1180, 1.1], [1600,1000, 1.4], [780,760, 0.8], [900,700, 0.9], [1010,790, 0.75], [1040,930, 0.85], [930,960, 0.7], [820,900, 0.9], [720,880, 0.7], [880,840, 1], [960,1060, 0.75], [840,1050, 0.65], [780,640, 0.7], [1070,700, 0.8], [720,760, 0.75], [980,620, 0.65]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[640,330, -1.6], [380,900, -0.2], [1100,1420, 2.6], [1500,900, 1.2]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 14.3]] as Array<[number, number, number]>,
  }
}

export const g24: Giratoire = { centre: at(C), rayon: 22, secteur: '1206_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
