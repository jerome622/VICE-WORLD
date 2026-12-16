// Giratoire n° 1, boulevard Sainte-Beuve / rue d'Ambleteuse (front de mer) : orthophoto IGN + Street View juin 2025.
// Mini-giratoire : herbe sèche, pavés clairs, îlots, dents de ralentisseur, piste rouge et barrière de bois côté mer. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import type { Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-610.5 + u! / 20, -1711.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [698, 700]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 32 }, (_, i): P[] => [pt(r1, i / 16 * Math.PI), pt(r2, i / 16 * Math.PI), pt(r2, (i + 1) / 16 * Math.PI), pt(r1, (i + 1) / 16 * Math.PI)])
const stripes = (centres: number[], dx: number, dy: number, l = 32) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * l, v - dy * l, u + dx * l, v + dy * l, 10] })

const CHAUSSEE = [
  poly([600,480, 720,440, 760,200, 800,0, 1020,0, 960,200, 890,330, 870,460, 900,600, 960,720, 940,800, 890,880, 800,930, 660,950, 560,930, 450,890, 440,780, 450,650, 490,540]),
  poly([440,890, 660,950, 570,1050, 460,1250, 380,1400, 180,1400, 300,1150]),
  poly([890,720, 960,720, 1100,850, 1240,1050, 1400,1220, 1400,1400, 1280,1400, 1120,1180, 960,990, 860,900]),
]
const RAISED = [
  { ring: poly([810,250, 848,262, 795,455, 740,445, 775,370]), h: 0.14, mat: 'trottoir' },
  { ring: poly([700,205, 725,215, 690,380, 620,450, 530,500, 480,550, 470,520, 540,430, 620,320]), h: 0.14, mat: 'herbe' },
  { ring: poly([430,700, 445,720, 440,880, 400,870, 420,760]), h: 0.14, mat: 'herbe' },
  { ring: poly([360,980, 395,985, 210,1400, 170,1400]), h: 0.14, mat: 'herbe' },
  { ring: poly([700,0, 790,0, 730,140, 690,230, 560,420, 480,530, 440,640, 420,760, 340,960, 230,1250, 170,1400, 90,1400, 260,1000, 340,720, 420,500, 520,340, 640,140]), h: 0.1, mat: 'velo_rouge' },
  { ring: poly([1060,0, 1120,0, 960,320, 930,500, 1000,620, 1100,770, 1240,960, 1400,1150, 1400,1220, 1240,1050, 1100,850, 960,720, 900,600, 870,460, 890,330, 960,200]), h: 0.12, mat: 'trottoir_enrobe' },
  { ring: poly([660,950, 800,930, 890,880, 960,990, 1120,1180, 1280,1400, 1150,1400, 1000,1150, 880,1000, 760,985, 680,1050, 570,1230, 520,1400, 380,1400, 460,1250, 570,1050]), h: 0.12, mat: 'trottoir_enrobe' },
]
const ZEBRAS = [
  ...stripes([765,105, 795,118, 825,132, 855,145, 885,162, 915,175, 945,190, 990,228], -0.42, 0.9),
  ...stripes([348,912, 378,918, 410,928, 442,940, 475,958, 505,975, 540,1000, 575,1025], -0.35, 0.93),
  ...stripes([1070,808, 1045,835, 1018,862, 990,890, 965,915, 945,940], 0.7, 0.7),
]
const DOTS = poly([662,438, 683,437, 704,437, 724,438, 575,932, 596,940, 617,948, 638,954, 950,775, 942,795, 932,812])
const PAINTED = [poly([540,900, 585,935, 515,970]), poly([930,820, 965,875, 895,865]), poly([792,245, 858,258, 798,462, 735,448])]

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
  for (const q of anneau(72, 108)) fill('paves', q, 0.12)
  for (const q of anneau(66, 74)) fill('bordure', q, 0.2)
  for (const q of anneau(2, 68)) fill('terre_battue', q, 0.2)
  for (let i = 0; i < 40; i++) { const a = i * 2.4, [x, z] = pt(Math.sqrt(i / 40) * 62, a); (mesh.blobs ??= []).push([x, y(x, z, 0.21), z, 0.5, 0.12, 0.5, i, i % 3 ? '#9a9250' : '#7d8240']) }
  { const [x, z] = pt(62, 1.7); fleche(x, z, 1.7); const [px, pz] = pt(20, 2.4); post(px, pz, 0.6); box(px, pz, 0.75, 0.45, 0.35, 0.04, '#e9e9e4') }
  { const [x, z] = at([760,380]); post(x, z, 0.8); box(x, z, 0.8, 0.45, 0.45, 0.05, '#1f55a8', -0.2) }
  cedez([[625,425, -0.2,-1], [668,992, -0.6,1], [978,765, 1,1]])
  mats([[300,720, 1.2], [1070,250, 0.2]], 3, '#2b2f33')
  barriere([[620,60, 410,520], [410,520, 250,1000], [250,1000, 100,1390]], 1.1)
  barriere([[1110,830, 1300,1070]])
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1180,180, 0.6], [1230,620, 0.7], [1280,430, 0.6]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[700,190, 0.4], [520,500, -0.6], [340,1010, -1.2], [960,880, 2.6], [930,420, 2.9]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), 2.5]] as Array<[number, number, number]>,
  }
}

export const g1: Giratoire = { centre: at(C), rayon: 30, secteur: '1201_14144', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
