// Giratoire n° 31, boulevard Beaucerf / Voltaire / Daunou / Auguste Comte : orthophoto IGN + Street View juin 2025.
// Mini-giratoire : pastille d'herbe avec un petit palmier, anneau clair, ligne blanche ; terre-pleins plantés et barrières noires. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import { surfaceOf, type Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [521.1 + u! / 20, 803.6 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [798, 795]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])

const CHAUSSEE = [
  poly([585,605, 700,545, 860,525, 1000,620, 1100,720, 1090,850, 1000,975, 880,1060, 740,1070, 580,930, 440,880, 455,820]),
  poly([0,50, 700,500, 720,560, 590,640, 460,830, 330,730, 290,640, 0,420]),
  poly([860,530, 1010,370, 1200,300, 1270,480, 1100,720, 1000,620]),
  poly([440,880, 580,930, 700,1060, 640,1140, 300,1500, 140,1600, 0,1600, 0,1420, 380,960]),
]
const RAISED = [
  { ring: poly([0,0, 90,40, 500,300, 620,430, 720,500, 850,500, 940,420, 1000,340, 960,380, 880,400, 720,480, 600,420, 420,290, 0,60]), h: 0.12, mat: 'trottoir' },
  { ring: poly([440,540, 462,528, 600,615, 585,640]), h: 0.2, mat: 'herbe' },
  { ring: poly([330,630, 380,620, 440,700, 450,790, 400,800, 345,720]), h: 0.2, mat: 'herbe' },
  { ring: poly([0,620, 300,600, 450,830, 420,900, 330,960, 60,1230, 0,1230]), h: 0.12, mat: 'trottoir' },
  { ring: poly([40,1420, 420,1070, 470,1060, 500,1090, 100,1470]), h: 0.2, mat: 'herbe' },
  { ring: poly([640,1140, 700,1065, 780,1055, 880,1110, 960,1190, 930,1260, 640,1600, 160,1600, 300,1500]), h: 0.14, mat: 'herbe' },
  { ring: poly([880,1060, 1000,975, 1090,850, 1100,720, 1180,620, 1180,840, 1000,1140, 960,1190]), h: 0.12, mat: 'trottoir' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 30, v - dy * 30, u + dx * 30, v + dy * 30, 10] })
const ZEBRAS = [
  ...stripes([470,410, 458,432, 446,454, 434,476, 422,498, 410,520], 0.87, 0.5), ...stripes([335,487, 322,509, 309,531, 296,553, 283,578], 0.87, 0.5),
  ...stripes([55,528, 85,540, 115,552, 148,565, 175,578], -0.4, 0.92), ...stripes([960,415, 980,440, 1002,462, 1020,480], 0.7, -0.7), ...stripes([1140,500, 1170,515, 1200,532, 1230,548], 0.45, -0.9),
  ...stripes([345,945, 368,968, 392,990, 415,1010, 440,1035], 0.7, -0.7), ...stripes([515,1015, 535,1040, 555,1065, 575,1090, 598,1118, 620,1140], 0.85, -0.52),
]
const DOTS = poly([860,532, 880,540, 900,548, 918,558, 935,568, 558,672, 540,700, 522,725, 505,748, 488,772, 470,800, 462,815, 590,970, 610,990, 640,1008, 670,1025, 700,1040, 735,1052, 1065,838, 1052,862, 1040,890, 1030,915])
const PAINTED = [poly([945,565, 1030,505, 1100,520, 1010,645]), poly([560,625, 605,610, 560,668]), poly([545,912, 590,960, 510,965]), poly([1025,912, 990,985, 1035,975])]
const BARRIERES = [[120,85, 470,315], [1120,720, 980,990], [330,975, 130,1190], [660,1150, 900,1120]]

function dessin(mesh: Mesh, sector: Sector, _road: number, { y, fill, relief, band, box, board }: Pinceau) {
  for (const zone of CHAUSSEE) fill('asphalte', zone, 0.008)
  relief(RAISED)
  for (const q of anneau(50, 70)) fill('paves', q, 0.12)
  for (const q of anneau(46, 52)) fill('bordure', q, 0.18)
  for (const q of anneau(2, 46)) fill('herbe', q, 0.18)
  for (const q of anneau(76, 82)) fill('peinture', q, 0.024)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.2, p[1]], [p[0] + 0.2, p[1]], 0.3)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  const post = (x: number, z: number, h: number, tone = '#2b2f33', w = 0.08) => box(x, z, h / 2, w, h, w, tone)
  { // petit palmier : stipe court et palmes retombantes (rubans doubles face)
    const [x, z] = at(C), g = y(x, z, 0.18), s = surfaceOf(mesh, 'herbe'), top = g + 1.15
    box(x, z, 0.6, 0.34, 1.15, 0.34, '#6b573c')
    for (let k = 0; k < 14; k++) {
      const a = k * 2.4, dx = Math.cos(a), dz = Math.sin(a), l = 1.2 + (k % 3) * 0.25, up = 0.35 + (k % 4) * 0.18, tint = [['0.75', '0.95'], ['0.62', '0.8'], ['0.85', '1']][k % 3]!
      const q = [[x, top, z], [x + dx * l * 0.55 - dz * 0.18, top + up, z + dz * l * 0.55 + dx * 0.18], [x + dx * l, top + up - 0.4, z + dz * l], [x + dx * l * 0.55 + dz * 0.18, top + up, z + dz * l * 0.55 - dx * 0.18]]
      for (const i of [0, 1, 2, 0, 2, 3, 0, 2, 1, 0, 3, 2]) { s.positions.push(...q[i]!); s.uvs.push(q[i]![0]!, q[i]![2]!); s.colors.push(Number(tint[0]), Number(tint[1]), 0.6) }
    }
  }
  { // flèche bleue devant le palmier
    const [x, z] = pt(44, 0.9)
    post(x, z, 0.8)
    box(x, z, 0.95, 0.55, 0.55, 0.05, '#1f55a8', 0.9)
    box(x, z, 0.95, 0.34, 0.08, 0.07, '#f2f4f6', 0.9)
  }
  for (const [x1, y1, x2, y2] of BARRIERES) { // barrières de trottoir noires à croisillons
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), l = Math.hypot(bx - ax, bz - az), n = Math.ceil(l / 2), turn = Math.atan2(-(bz - az), bx - ax)
    for (const h of [0.45, 1]) box((ax + bx) / 2, (az + bz) / 2, h, l, 0.06, 0.06, '#24272a', turn)
    for (let j = 0; j <= n; j++) post(ax + (bx - ax) * j / n, az + (bz - az) * j / n, 1.05)
  }
  for (const [x1, y1, x2, y2] of [[455,545, 590,625], [345,640, 440,790], [60,1435, 480,1075]]) { // couvre-sol des terre-pleins
    for (let i = 0; i < 40; i++) {
      const t = i / 40, [x, z] = at([x1! + (x2! - x1!) * t + (i * 31 % 13) - 6, y1! + (y2! - y1!) * t + (i * 17 % 13) - 6])
      ;(mesh.blobs ??= []).push([x, y(x, z, 0.3), z, 0.55, 0.3 + (i % 3) * 0.08, 0.55, i, ['#4f7a2c', '#5d8a34', '#476d2a'][i % 3]!])
    }
  }
  for (const [u, v, nx, nz] of [[950,520, 0.7,-0.7], [545,625, -1,-0.6], [530,975, -0.6,1], [1045,985, 0.8,0.8]]) { // cédez-le-passage
    const [x, z] = at([u!, v!])
    post(x, z, 2.3, '#5d646a', 0.1)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
  void sector
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[370,690, 0.55], [420,760, 0.45], [150,1340, 0.6], [330,1180, 0.6], [770,1480, 0.7]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[445,555, -0.6], [330,370, 0.9], [1110,800, 3.1], [760,1110, -1.6], [150,1100, 2.3]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 0.3]] as Array<[number, number, number]>,
  }
}

export const g31: Giratoire = { centre: at(C), rayon: 30, secteur: '1203_14139', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
