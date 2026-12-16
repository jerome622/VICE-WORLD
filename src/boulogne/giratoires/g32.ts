// Giratoire n° 32, viaduc Jean Jaurès / boulevard Montesquieu : orthophoto IGN + Street View juin 2025 (moitié sud dans l'ombre sur la photo aérienne).
// Grand dôme de pelouse, couronne de pavés bruns et bordure à crans, portique métallique vert en treillis au sud, ancre, massifs en arc. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import { surfaceOf, type Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-686 + u! / 20, 942.1 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [910, 900]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const anneau = (r1: number, r2: number) => Array.from({ length: 56 }, (_, i): P[] => [pt(r1, i / 28 * Math.PI), pt(r2, i / 28 * Math.PI), pt(r2, (i + 1) / 28 * Math.PI), pt(r1, (i + 1) / 28 * Math.PI)])

const BRANCHES = [
  poly([0,590, 330,560, 440,600, 360,760, 330,880, 200,870, 0,860]),
  poly([950,260, 1140,0, 1520,0, 1480,230, 1350,450, 1150,370]),
  poly([1430,1050, 1540,1000, 1800,1350, 1800,1560, 1600,1420, 1330,1330]),
  poly([300,900, 420,1100, 560,1330, 480,1500, 250,1250, 0,1000, 0,880]),
]
const RAISED = [
  { ring: poly([0,520, 280,450, 500,330, 700,210, 995,0, 1140,0, 960,260, 830,275, 640,350, 500,420, 420,500, 340,590, 220,660, 140,690, 0,710]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1060,310, 1210,150, 1285,140, 1290,430]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([0,850, 290,760, 295,950, 130,900]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1475,1120, 1500,1100, 1700,1350, 1360,1300]), h: 0.12, mat: 'trottoir_brique' },
  { ring: poly([1520,0, 1800,0, 1800,1330, 1550,1000, 1500,800, 1400,600, 1350,450, 1480,230]), h: 0.14, mat: 'herbe' },
  { ring: poly([0,1010, 250,1260, 500,1520, 900,1600, 1400,1450, 1600,1440, 1800,1580, 1800,1800, 0,1800]), h: 0.14, mat: 'herbe' },
]
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 32, v - dy * 32, u + dx * 32, v + dy * 32, 11] })
const ZEBRAS = [
  ...stripes([1220,40, 1240,50, 1260,60, 1280,70, 1300,80, 1320,90, 1340,100], -0.45, 0.9), ...stripes([1415,145, 1432,155, 1450,165], -0.4, 0.92),
  ...stripes([105,690, 100,715, 97,740, 94,765, 90,790, 86,815], 1, -0.12),
]
const DOTS = poly([970,283, 990,288, 1010,292, 1030,296, 1048,300, 298,960, 300,985, 303,1010, 308,1035, 315,1060, 1510,958, 1505,990, 1500,1020, 1495,1050, 1488,1078])
const PAINTED = [poly([1060,300, 1305,440, 1315,140, 1240,105]), poly([140,800, 300,745, 295,960]), poly([1355,1300, 1490,1100, 1780,1390])]
const MASSIFS = [[660,610, 665,700, 670,780], [900,975, 980,970, 1060,955, 1150,935, 1220,900, 1270,850], [560,590, 640,630]]


function dessin(mesh: Mesh, _sector: Sector, _road: number, { y, fill, relief, band, box }: Pinceau) {
  for (const q of anneau(470, 610)) fill('asphalte', q, 0.01)
  for (const b of BRANCHES) fill('asphalte', b, 0.008)
  relief(RAISED)
  for (const q of anneau(455, 472)) fill('bordure', q, 0.2)
  for (const q of anneau(425, 455)) fill('pave_gres', q, 0.22)
  // dôme de pelouse : couronnes de plus en plus hautes, raccordées au terrain
  const herbe = surfaceOf(mesh, 'herbe'), pts = anneau(424, 425).map((q) => q[1]!), base = pts.reduce((s, [x, z]) => s + y(x, z, 0.22), 0) / pts.length
  const H = (r: number, x: number, z: number) => r >= 424 ? y(x, z, 0.22) : Math.max(y(x, z, 0.2), base + 1.3 * (1 - (r / 425) ** 2))
  for (const [r1, r2] of [[2, 110], [110, 220], [220, 330], [330, 425]]) for (const q of anneau(r1!, r2!)) {
    const v = q.map(([x, z], i) => [x, H(i === 0 || i === 3 ? r1! : r2!, x, z), z] as const)
    for (const i of [0, 2, 1, 0, 3, 2]) { herbe.positions.push(...v[i]!); herbe.uvs.push(v[i]![0], v[i]![2]); herbe.colors.push(1, 1, 1) }
  }
  const sol = (x: number, z: number, h: number) => base + 1.3 * Math.max(0, 1 - (Math.hypot(x - at(C)[0], z - at(C)[1]) * 20 / 425) ** 2) + h
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.16))
  const post = (x: number, z: number, h: number, tone = '#5d646a', w = 0.1) => box(x, z, h / 2, w, h, w, tone)
  const libre = (x: number, z: number, yy: number, w: number, h: number, d: number, tone: string, turn = 0) => mesh.boxes.push([x, yy, z, w, h, d, turn, tone])
  const barre = (a: [number, number, number], b: [number, number, number], e: number, tone: string) => { // barre inclinée en petits tronçons
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) / (e * 0.9))
    for (let i = 0; i <= n; i++) libre(a[0] + (b[0] - a[0]) * i / n, a[2] + (b[2] - a[2]) * i / n, a[1] + (b[1] - a[1]) * i / n, e, e, e, tone)
  }
  // portique vert en treillis, côté sud de l'île : trois pylônes et une poutre
  const vert = '#4f7d6c', pylones = [[640,1120], [830,1190], [1060,1200]].map((p) => at(p))
  const haut = Math.max(...pylones.map(([x, z]) => sol(x, z, 0))) + 6
  pylones.forEach(([x, z]) => {
    const g = sol(x, z, 0)
    for (const [dx, dz] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]]) barre([x + dx!, g, z + dz!], [x + dx!, haut, z + dz!], 0.11, vert)
    for (let h = g + 0.3; h + 1 < haut; h += 1) for (const s of [-0.6, 0.6]) { barre([x - 0.6, h, z + s], [x + 0.6, h + 1, z + s], 0.05, vert); barre([x + s, h, z - 0.6], [x + s, h + 1, z + 0.6], 0.05, vert) }
  })
  for (let i = 0; i + 1 < pylones.length; i++) {
    const [ax, az] = pylones[i]!, [bx, bz] = pylones[i + 1]!
    for (const h of [haut - 0.8, haut]) barre([ax, h, az], [bx, h, bz], 0.12, vert)
    for (let k = 0; k < 8; k++) barre([ax + (bx - ax) * k / 8, haut - 0.8, az + (bz - az) * k / 8], [ax + (bx - ax) * (k + 1) / 8, haut, az + (bz - az) * (k + 1) / 8], 0.05, vert)
  }
  { // ancre noire couchée de biais au centre
    const [x, z] = at([1000,715]), g = sol(x, z, 0), noir = '#23262a'
    const tete: [number, number, number] = [x - 4.5, g + 2.8, z - 4]
    barre([x, g + 0.2, z], tete, 0.26, noir)
    barre([x - 1.6, g + 0.15, z + 1.2], [x + 1.6, g + 1.1, z - 1.2], 0.2, noir)
    barre([tete[0] - 0.9, tete[1], tete[2] + 1], [tete[0] + 0.9, tete[1], tete[2] - 1], 0.16, noir)
  }
  MASSIFS.forEach((line, k) => {
    for (let i = 0; i + 3 < line.length; i += 2) for (let j = 0; j < 6; j++) {
      const t = j / 6, [x, z] = at([line[i]! + (line[i + 2]! - line[i]!) * t + (j * 37 % 23) - 11, line[i + 1]! + (line[i + 3]! - line[i + 1]!) * t + (j * 19 % 23) - 11]), s = 0.8 + ((j + i + k) % 4) * 0.25
      ;(mesh.blobs ??= []).push([x, sol(x, z, s * 0.3), z, s, s * 0.75, s, j, ['#4a6b2c', '#5d7d36', '#3f5e2a', '#8a955e'][(j + k + i / 2) % 4]!])
    }
  })
  { // flèche bleue et panneau du sentier
    const [x, z] = pt(405, 0.9), t = Math.atan2(Math.cos(0.9), Math.sin(0.9))
    post(x, z, 1.9)
    for (const roll of [0, 1]) box(x, z, 1.9, roll ? 0.68 : 0.95, roll ? 0.95 : 0.68, 0.05, '#1f55a8', t)
    box(x, z, 1.9, 0.6, 0.13, 0.07, '#f2f4f6', t)
    const [px, pz] = at([1260,1010])
    libre(px, pz, sol(px, pz, 0.8), 0.08, 1.6, 0.08, '#3a3e42'); libre(px, pz, sol(px, pz, 1.7), 0.6, 0.45, 0.05, '#e9e9e4', 0.6)
  }
  for (const [u, v, turn] of [[190,715, 1.4], [1165,200, 0.4]]) { // mâts de direction
    const [x, z] = at([u!, v!])
    post(x, z, 4.6, '#2e3236', 0.14)
    for (let i = 0; i < 4; i++) box(x, z, 4.5 - i * 0.36, 1.5, 0.3, 0.05, i % 2 ? '#d8d6c4' : '#e8e9e4', turn!)
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: [[1620,300, 1.1], [1660,560, 1.2], [1600,820, 1.1], [1720,1000, 1], [1690,180, 1], [200,1350, 1.2], [420,1620, 1.3], [800,1680, 1.2], [1150,1660, 1.1], [1450,1600, 1.1], [80,1150, 1]].map(([u, v, s]) => ({ ...place(at([u!, v!])), size: s!, kind: 0, turn: u! })),
    lamps: [[640,215, 0.9], [60,500, -0.4], [1530,500, 3.3], [1400,1420, -1.2]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at([640,1120]), 1], [...at([830,1190]), 1], [...at([1060,1200]), 1]] as Array<[number, number, number]>,
  }
}

export const g32: Giratoire = { centre: at(C), rayon: 40, secteur: '1201_14139', hausse: 0.14, zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
