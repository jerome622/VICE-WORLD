// Giratoire n° 23, boulevard du Bassin Napoléon / place de la République : orthophoto IGN + Street View juin 2025.
// Îlot minéral nu (gravier clair légèrement bombé), bordure et ligne blanche, îlots et trottoirs rouge-brun, mâts de direction. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-439.6 + u! / 20, 360.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [797, 801]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 48 }, (_, i): P[] => [pt(r1, i / 24 * Math.PI), pt(r2, i / 24 * Math.PI), pt(r2, (i + 1) / 24 * Math.PI), pt(r1, (i + 1) / 24 * Math.PI)])

const BRANCHES = [
  poly([0,190, 180,230, 330,340, 470,405, 640,430, 520,560, 430,660, 400,700, 300,580, 200,450, 80,340, 0,310]),
  poly([880,300, 940,0, 1070,0, 1035,300, 1100,350, 1190,430, 1110,520, 1000,450, 900,420, 780,425]),
  poly([1150,650, 1260,775, 1600,790, 1600,965, 1250,985, 1140,990, 1100,940]),
  poly([630,1150, 1010,1130, 965,1250, 945,1350, 1030,1600, 790,1600, 700,1380, 650,1260]),
]
const RAISED = [
  { ring: poly([300,90, 560,0, 920,0, 900,240, 850,320, 740,400, 640,430, 470,405, 330,340, 300,200]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1070,0, 1600,0, 1600,770, 1330,760, 1230,700, 1170,580, 1190,430, 1100,350, 1035,300]), h: 0.12, mat: 'trottoir' },
  { ring: poly([945,1350, 965,1250, 1010,1130, 1100,1045, 1250,990, 1600,970, 1600,1100, 1150,1210, 1100,1600, 1030,1600]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([0,310, 80,340, 200,450, 300,580, 390,760, 430,900, 520,1060, 640,1330, 760,1600, 540,1600, 300,900, 0,520]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([376,522, 432,498, 494,522, 422,640]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1192,815, 1295,850, 1286,885, 1182,900]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([766,1200, 898,1186, 848,1272, 800,1276]), h: 0.12, mat: 'trottoir_brique' },
]
const PISTES = [poly([470,1040, 560,1090, 650,1210, 735,1330, 665,1345, 590,1245, 480,1085]), poly([1000,385, 1060,330, 1190,470, 1140,520])]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 34, v - dy * 34, u + dx * 34, v + dy * 34, 12] })
const ZEBRAS = [
  ...stripes([270,550, 292,528, 314,506, 336,484, 358,462, 380,440, 402,418, 424,396], 0.85, 0.52),
  ...stripes([878,295, 906,305, 934,315, 962,325, 990,335, 1018,345, 1046,355, 1074,365], -0.45, 0.9),
  ...stripes([1352,790, 1352,816, 1352,842, 1352,868, 1352,894, 1352,920, 1352,946, 1352,968], 1, 0),
  ...stripes([645,1398, 681,1382, 717,1366, 753,1350, 789,1334, 825,1318, 861,1302, 897,1286, 932,1270], 0.36, 0.93),
]
const DOTS = poly([828,408, 855,412, 882,415, 910,420, 418,680, 410,710, 403,740, 398,770, 395,800, 1170,668, 1177,700, 1184,732, 1190,765, 905,1180, 930,1172, 955,1163, 980,1152, 1003,1140])
const PAINTED = [poly([370,512, 436,484, 508,516, 418,660]), poly([1180,800, 1308,846, 1296,898, 1172,910]), poly([752,1192, 912,1176, 855,1290, 792,1294]), poly([930,425, 1000,378, 1062,450, 1028,468])]
const POTELETS = [[1105,40, 1210,400], [895,60, 845,240], [830,290, 590,360]]

function dessin(_mesh: Mesh, _sector: Sector, _road: number, { fill, relief, band, box, board }: Pinceau) {
  for (const q of anneau(255, 395)) fill('asphalte', q, 0.01)
  for (const b of BRANCHES) fill('asphalte', b, 0.008)
  relief(RAISED)
  PISTES.forEach((p, i) => fill('velo_rouge', p, i ? 0.02 : 0.135))
  // îlot minéral : trois couronnes de gravier de plus en plus hautes (bombé)
  for (const [r1, r2, h] of [[175, 252, 0.16], [90, 175, 0.24], [2, 90, 0.3]]) for (const q of anneau(r1!, r2!)) fill('terre_battue', q, h!)
  for (const q of anneau(252, 264)) fill('bordure', q, 0.18)
  for (const q of anneau(276, 283)) fill('peinture', q, 0.024)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.14))
  const post = (x: number, z: number, h: number, tone = '#2e3236', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  for (const [u, v, turn] of [[428,545, 0.5], [1228,858, -0.1]]) { // mâts de direction
    const [x, z] = at([u!, v!])
    post(x, z, 4.2, '#2e3236', 0.12)
    for (let i = 0; i < 6; i++) box(x, z, 4 - i * 0.34, 1.5, 0.28, 0.05, i % 3 ? '#d8d6c4' : '#b9bcb2', turn! + (i < 3 ? 0.25 : -0.3))
  }
  { // dos d'un panneau rond au bord de l'îlot
    const [x, z] = pt(238, 1.2)
    post(x, z, 1.4)
    box(x, z, 1.55, 0.6, 0.6, 0.06, '#3a3e42', 0.3)
  }
  for (const [x1, y1, x2, y2] of POTELETS) {
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2.4))
    for (let i = 0; i <= n; i++) post(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 1, '#24272a', 0.13)
  }
  for (const [u, v, nx, nz] of [[792,398, 0.2,-1], [1215,665, 0.9,-0.2], [965,1120, 0.3,1]]) { // cédez-le-passage
    const [x, z] = at([u!, v!])
    post(x, z, 2.3)
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [],
    lamps: [[700,372, 1.3], [255,590, 0.6], [1150,760, 3.3], [990,1210, 4]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at([428,545]), 0.12], [...at([1228,858]), 0.12]] as Array<[number, number, number]>,
  }
}

export const g23: Giratoire = { centre: at(C), rayon: 34, secteur: '1201_14140', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
