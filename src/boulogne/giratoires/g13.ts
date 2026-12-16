// Giratoire n° 13, boulevard Gambetta / Sainte-Beuve / rue de Folkestone : orthophoto IGN + Street View juin 2025.
// Palmiers, agaves et rochers sur gravier clair, anneau de pavés, parvis beige au nord-est. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import { surfaceOf, type Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-463.7 + u! / 20, -429.9 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 808]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 48 }, (_, i): P[] => [pt(r1, i / 24 * Math.PI), pt(r2, i / 24 * Math.PI), pt(r2, (i + 1) / 24 * Math.PI), pt(r1, (i + 1) / 24 * Math.PI)])

const ASPHALT = poly([0,30, 60,0, 250,170, 430,310, 600,420, 750,450, 900,470, 1000,510, 1080,580, 1140,680, 1200,780, 1300,850, 1450,920, 1600,1000, 1600,1180, 1450,1100, 1300,1020, 1230,1080, 1150,1080, 1080,1120, 1000,1130,
  960,1200, 910,1290, 900,1350, 1000,1600, 840,1600, 760,1400, 690,1240, 640,1140, 560,1070, 490,980, 440,880, 420,800, 380,760, 330,720, 250,640, 150,500, 80,380, 0,260])
const RAISED = [
  { ring: poly([60,0, 600,0, 750,250, 1000,400, 1600,620, 1600,1000, 1450,920, 1300,850, 1200,780, 1140,680, 1080,580, 1000,510, 900,470, 750,450, 600,420, 430,310, 250,170]), h: 0.12, mat: 'trottoir_chaud' },
  { ring: poly([0,260, 80,380, 150,500, 250,640, 330,720, 420,800, 440,880, 490,980, 560,1070, 640,1140, 690,1240, 760,1400, 840,1600, 640,1600, 500,1400, 300,1000, 0,800]), h: 0.12, mat: 'herbe' },
  { ring: poly([1000,1130, 1150,1080, 1230,1080, 1300,1020, 1450,1100, 1600,1180, 1600,1600, 1000,1600, 900,1350, 910,1290, 960,1200]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([175,470, 350,520, 462,672, 432,692, 340,642, 240,600, 195,540]), h: 0.14, mat: 'herbe' }, // îlot planté nord-ouest
  { ring: poly([452,425, 585,492, 522,560]), h: 0.1, mat: 'pave_gres' },
  { ring: poly([750,1165, 830,1165, 815,1212, 770,1212]), h: 0.1, mat: 'pave_gres' },
  { ring: poly([1162,830, 1220,852, 1198,910, 1150,905]), h: 0.1, mat: 'pave_gres' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 34, v - dy * 34, u + dx * 34, v + dy * 34, 13] })
const ZEBRAS = [
  ...stripes([1268,835, 1256,862, 1242,888], 0.87, 0.5), ...stripes([1238,940, 1234,967, 1229,994, 1222,1021, 1215,1048], 0.98, 0.2),
  ...stripes([688,1226, 718,1230, 748,1234], 0.25, 0.97), ...stripes([838,1250, 862,1254, 886,1258, 910,1262], -0.1, 1),
]
const DOTS = poly([508,585, 492,612, 476,640, 442,705, 434,735, 429,765, 426,795, 1163,742, 1164,770, 1165,800, 848,1163, 874,1158, 900,1152, 926,1145, 952,1137, 975,1128])
const PAINTED = [poly([445,405, 600,490, 515,578]), poly([735,1150, 848,1152, 826,1230, 762,1230]), poly([1158,815, 1232,842, 1205,918, 1145,915])]

function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box, board }: Pinceau) {
  fill('asphalte', ASPHALT, 0.008)
  relief(RAISED)
  for (const q of anneau(160, 208)) fill('pave_gres', q, 0.05)
  for (const q of anneau(148, 162)) fill('bordure', q, 0.16)
  for (const q of anneau(2, 150)) fill('terre_battue', q, 0.18) // sable, qui suit le relief
  for (const r of [poly([680,680, 790,660, 870,700, 830,760, 720,750]), poly([690,790, 760,830, 740,900, 680,860])]) fill('herbe', r, 0.2)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.16))
  // feuille : ruban qui part du point (x, h, z), monte puis retombe
  const leaf = (x: number, h: number, z: number, a: number, len: number, rise: number, drop: number, width: number, tone: number[]) => {
    const s = surfaceOf(mesh, 'herbe'), dx = Math.cos(a), dz = Math.sin(a)
    const node = (t: number) => { const w = width * Math.sin(Math.PI * (0.15 + t * 0.85)) / 2, px = x + dx * len * t, pz = z + dz * len * t, py = h + rise * Math.sin(Math.PI * t * 0.7) - drop * t * t; return [[px - dz * w, py, pz + dx * w], [px + dz * w, py, pz - dx * w]] }
    for (let i = 0; i < 4; i++) {
      const [a1, b1] = node(i / 4), [a2, b2] = node((i + 1) / 4)
      for (const p of [a1, b1, b2, a1, b2, a2, a1, b2, b1, a1, a2, b2]) { s.positions.push(...p!); s.uvs.push(p![0]!, p![2]!); s.colors.push(...tone) }
    }
  }
  // palmiers (Trachycarpus, comme sur les photos) : tronc brun, boule de palmes, jupe de palmes sèches
  const PALMS = [[718,722, 3.4], [772,698, 5.2], [832,716, 4.4], [892,744, 3.0], [702,772, 2.6], [765,778, 4.6], [842,800, 3.8], [902,832, 2.4], [742,842, 2.2], [858,872, 2.0]]
  PALMS.forEach(([u, v, h], k) => {
    const [x, z] = at([u!, v!]), top = y(x, z, h!)
    for (let j = 0; j < 4; j++) box(x, z, h! * (j + 0.5) / 4, 0.3 - j * 0.02, h! / 4 + 0.02, 0.3 - j * 0.02, j % 2 ? '#5b4b38' : '#66553f', k + j)
    for (let i = 0; i < 20; i++) leaf(x, top, z, i / 20 * 6.283 + k, 1.45 + (i % 3) * 0.25, i % 2 ? 0.95 : 0.45, i % 2 ? 0.5 : 0.95, 0.46, i % 4 ? [1.1, 1.35, 0.85] : [1.45, 1.6, 1])
    for (let i = 0; i < 7; i++) leaf(x, top - 0.15, z, i / 7 * 6.283 + k * 2, 0.75, 0.05, 0.8, 0.22, [1.9, 1.4, 0.8])
  })
  for (const [u, v] of [[688,862], [770,905], [690,718], [905,880]]) { // agaves
    const [x, z] = at([u!, v!])
    for (let i = 0; i < 11; i++) leaf(x, y(x, z, 0.25), z, i / 11 * 6.283, 0.55 + (i % 3) * 0.15, 0.55, 0.1, 0.2, [1.3, 1.7, 1.8])
  }
  ;[[802,918], [874,902], [688,806], [642,838]].forEach((r, i) => { const [x, z] = at(r); box(x, z, 0.42, 0.9 - (i % 2) * 0.25, 0.5, 0.65, i % 2 ? '#8d857a' : '#777067', i * 1.3) })
  const post = (x: number, z: number, h: number, tone = '#6f757b', w = 0.09) => box(x, z, h / 2, w, h, w, tone)
  { const [x, z] = at([800, 950]); post(x, z, 0.9); box(x, z, 1.05, 0.55, 0.45, 0.05, '#e9e9e4', 0) } // petit panneau blanc
  for (const a of [Math.PI / 2 - 0.12, -0.2, Math.PI * 1.15]) { // flèches bleues face aux entrées
    const [x, z] = pt(138, a), t = Math.atan2(Math.cos(a), Math.sin(a))
    post(x, z, 1)
    box(x, z, 1.2, 0.6, 0.6, 0.05, '#1f55a8', t)
    box(x, z, 1.2, 0.36, 0.08, 0.07, '#f2f4f6', t)
  }
  for (const [u, v, nx, nz] of [[1185,745, 0.85,0.5], [388,752, -0.6,-0.8]]) { // cédez-le-passage
    const [x, z] = at([u!, v!])
    post(x, z, 2.3, '#3c4044')
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
  { const [x, z] = at([790, 1190]); post(x, z, 3, '#2e3438', 0.14); box(x, z, 3, 1.9, 0.42, 0.06, '#c3c8cc', 0.25) } // flèche de direction grise
  // potelets noirs du parvis
  const LINE = [[610,395], [750,425], [900,445], [1010,490], [1095,565], [1160,665]]
  for (let k = 0; k + 1 < LINE.length; k++) {
    const [ax, az] = at(LINE[k]!), [bx, bz] = at(LINE[k + 1]!), n = Math.round(Math.hypot(bx - ax, bz - az) / 2)
    for (let i = 0; i < n; i++) post(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 1, '#222427', 0.12)
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: poly([250,520, 300,590, 120,900, 200,1000]).map((p, i) => ({ ...place(p), size: 0.9, kind: 0, turn: i })),
    lamps: [[965,1185, 2.8], [1215,775, 2.2], [355,625, -0.6], [1150,1110, 3.6]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 7.4], [...at([790,1190]), 0.1]] as Array<[number, number, number]>,
  }
}

export const g13: Giratoire = { centre: at(C), rayon: 36, secteur: '1201_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
