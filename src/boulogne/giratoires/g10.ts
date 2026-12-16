// Giratoire n° 10, boulevard Sainte-Beuve / rue Jules Lecomte (devant Nausicaá) : orthophoto IGN + Street View juin 2025 (et 2017).
// Dôme de gazon nervuré de pierre, large anneau pavé, blocs de béton côté mer, sphère de requins sur socle. Hauteurs estimées.
import { surfaceAt, type Sector } from '../data.ts'
import { surfaceOf, type Mesh } from '../batiments.ts'
import type { Giratoire, Pinceau } from '../giratoires.ts'

type P = [number, number]
const at = ([u, v]: number[]): P => [-639 + u! / 20, -701.4 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
const C = [800, 808]
const pt = (r: number, a: number): P => at([C[0]! + Math.cos(a) * r, C[1]! + Math.sin(a) * r])
const circle = (r: number, n = 56) => Array.from({ length: n }, (_, i): P => pt(r, i / n * 2 * Math.PI))

const ASPHALT = poly([690,0, 860,0, 880,120, 955,170, 990,300, 1010,420, 1045,540, 1150,570, 1250,520, 1290,600, 1150,690, 1075,730, 1060,900, 1085,1030, 1150,1190, 1240,1380, 1330,1600, 1150,1600,
  1050,1420, 965,1310, 880,1260, 800,1190, 700,1150, 600,1108, 520,1045, 470,970, 440,880, 440,760, 440,680, 330,730, 200,650, 150,580, 300,545, 420,535, 540,515, 630,470, 700,420, 750,300, 760,200, 720,100])
const RAISED = [
  { ring: poly([70,1055, 305,750, 362,792, 388,1018]), h: 0.14, mat: 'herbe' }, // triangle des requins
  { ring: poly([388,1030, 472,985, 520,1045, 600,1108, 700,1150, 800,1190, 880,1260, 965,1310, 1050,1420, 1150,1600, 640,1600, 640,1450, 380,1290, 355,1125, 60,1150, 70,1062]), h: 0.12, mat: 'trottoir' }, // parvis
  { ring: poly([1075,730, 1150,690, 1200,720, 1190,1000, 1300,1260, 1430,1600, 1330,1600, 1240,1380, 1150,1190, 1085,1030, 1060,900]), h: 0.12, mat: 'trottoir_enrobe' }, // trottoir est
]
const CYCLE = poly([350,695, 422,688, 445,880, 478,988, 440,1035, 390,1015, 374,860]) // bande cyclable rouge
const stripes = (centres: number[], dx: number, dy: number) => Array.from({ length: centres.length / 2 }, (_, i) => { const u = centres[i * 2]!, v = centres[i * 2 + 1]!; return [u - dx * 36, v - dy * 36, u + dx * 36, v + dy * 36, 13] })
const ZEBRAS = [
  ...stripes([772,178, 797,181, 822,184, 892,200, 918,205, 944,210], 0.1, 1),
  ...stripes([935,1318, 965,1308, 996,1298, 1025,1286, 1095,1265, 1122,1255, 1148,1246], 0.38, 0.92),
  ...stripes([190,615, 214,632, 238,648, 262,664, 286,680, 308,696], 0.75, -0.66),
]
const DOTS = poly([695,452, 718,443, 741,436, 763,434, 1072,1045, 1052,1062, 1030,1078, 500,590, 492,610, 484,630, 476,648])
const PAINTED = [poly([784,436, 892,458, 868,232, 842,232]), poly([926,1138, 1036,1092, 1072,1250, 1014,1256])]
const DOME = { r: 146, h: 2.3 } // rayon (px), hauteur (m)
// anneaux plats autour du dôme, en quartiers (un disque plein laisserait la butte du relief passer à travers le gazon)
const anneau = (r1: number, r2: number) => Array.from({ length: 48 }, (_, i): P[] => [pt(r1, i / 24 * Math.PI), pt(r2, i / 24 * Math.PI), pt(r2, (i + 1) / 24 * Math.PI), pt(r1, (i + 1) / 24 * Math.PI)])

function dessin(mesh: Mesh, sector: Sector, road: number, { y, fill, relief, band, box, board }: Pinceau) {
  fill('asphalte', ASPHALT, 0.008)
  relief(RAISED)
  for (const q of anneau(166, 228)) fill('pave_gres', q, 0.05)
  for (const q of anneau(146, 166)) fill('bordure', q, 0.14)
  fill('velo_rouge', CYCLE, 0.135)
  for (const [x1, y1, x2, y2, w] of ZEBRAS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const p of DOTS) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.35)
  for (const ring of PAINTED) ring.forEach((a, i) => band(a, ring[(i + 1) % ring.length]!, 0.16))
  // le dôme : anneaux de gazon, puis nervures de pierre (3 cercles et 12 rayons) posées 4 cm au-dessus
  // le relief IGN contient déjà une butte sous l'îlot : le dôme part du pied (moyenne du bord) et ne passe jamais sous le terrain
  const base = circle(DOME.r, 24).reduce((t, p) => t + surfaceAt(sector, ...p), 0) / 24 + road + 0.14
  const haut = (f: number) => DOME.h * Math.pow(Math.max(0, 1 - f * f), 0.75)
  const sommet = (f: number, a: number, up = 0) => { const [x, z] = pt(DOME.r * f, a); return [x, Math.max(base + haut(f), surfaceAt(sector, x, z) + road + 0.14 + 0.6 * (1 - f)) + up, z] }
  const face = (name: string, q: number[][]) => {
    const s = surfaceOf(mesh, name)
    for (const i of [0, 2, 1, 0, 3, 2]) { const p = q[i]!; s.positions.push(...p); s.uvs.push(p[0]!, p[2]!); s.colors.push(1, 1, 1) }
  }
  const N = 48, TAU = 2 * Math.PI
  for (let k = 0; k < 10; k++) for (let i = 0; i < N; i++) face('herbe', [sommet(k / 10, i / N * TAU), sommet(k / 10, (i + 1) / N * TAU), sommet((k + 1) / 10, (i + 1) / N * TAU), sommet((k + 1) / 10, i / N * TAU)])
  for (const f of [0.34, 0.6, 0.83]) for (let i = 0; i < N; i++) face('bordure', [sommet(f - 0.012, i / N * TAU, 0.05), sommet(f - 0.012, (i + 1) / N * TAU, 0.05), sommet(f + 0.022, (i + 1) / N * TAU, 0.05), sommet(f + 0.022, i / N * TAU, 0.05)])
  for (let i = 0; i < 12; i++) for (let k = 1; k < 10; k++) { const a = i / 12 * TAU + 0.13; face('bordure', [sommet(k / 10, a - 0.012 / (k / 10) * 0.6, 0.05), sommet(k / 10, a + 0.012 / (k / 10) * 0.6, 0.05), sommet((k + 1) / 10, a + 0.012 / ((k + 1) / 10) * 0.6, 0.05), sommet((k + 1) / 10, a - 0.012 / ((k + 1) / 10) * 0.6, 0.05)]) }

  const post = (x: number, z: number, h: number, tone = '#6f757b', w = 0.09) => box(x, z, h / 2, w, h, w, tone)
  // blocs de béton le long de la piste, du nord-ouest au sud
  const BLOCS = [[432,712, 436,800], [438,830, 462,940], [478,982, 530,1040], [560,1070, 700,1138], [730,1150, 850,1220], [875,1248, 985,1350], [1010,1385, 1110,1560]]
  for (const [x1, y1, x2, y2] of BLOCS) {
    const [ax, az] = at([x1!, y1!]), [bx, bz] = at([x2!, y2!]), n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 2.6))
    for (let i = 0; i <= n; i++) box(ax + (bx - ax) * i / n, az + (bz - az) * i / n, 0.4, 1.15, 0.55, 0.45, '#c6c4bb', Math.atan2(-(bz - az), bx - ax))
  }
  // poteaux noirs à tête blanche, entrée sud
  for (const p of [[915,1262], [890,1228], [1175,1218], [1200,1262], [1000,1345], [1112,1310]]) { const [x, z] = at(p); post(x, z, 1.05, '#1d1f22', 0.12); box(x, z, 1.11, 0.15, 0.12, 0.15, '#e6e6e2') }
  // cédez-le-passage
  for (const [u, v, nx, nz] of [[665,425, 0.1,-1], [1105,1075, 0.45,0.9], [430,545, -0.8,-0.6]]) {
    const [x, z] = at([u!, v!])
    post(x, z, 2.3, '#3c4044')
    board('velo_rouge', x, z, nx!, nz!, [[-0.5, 2.9], [0.5, 2.9], [0, 2.02]])
    board('peinture', x, z, nx!, nz!, [[-0.32, 2.79], [0.32, 2.79], [0, 2.23]])
  }
  // flèches bleues au bord du dôme, face aux trois entrées
  for (const a of [-Math.PI / 2 + 0.1, Math.PI / 3, Math.PI + 0.55]) {
    const [x, z] = pt(182, a), t = Math.atan2(Math.cos(a), Math.sin(a))
    post(x, z, 0.9)
    box(x, z, 1.15, 0.6, 0.6, 0.05, '#1f55a8', t)
    box(x, z, 1.15, 0.36, 0.08, 0.07, '#f2f4f6', t)
  }
  { // mât de direction à panneaux gris sur l'îlot nord
    const [x, z] = at([842, 340])
    post(x, z, 4.2, '#3f4a44', 0.12)
    for (let i = 0; i < 6; i++) box(x, z, 4 - i * 0.3, 1.3, 0.24, 0.05, '#aab0b4', i < 3 ? 0.35 : -0.35)
  }
  { // sphère de requins sur socle de pierre (devant Nausicaá)
    const [x, z] = at([272, 945])
    box(x, z, 0.9, 1.1, 1.8, 1.1, '#b9ad94')
    const R = 2, H = 1.8 + R
    for (const plan of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) for (let i = 0; i < 28; i++) {
      const a = i / 28 * Math.PI * 2
      if (plan === Math.PI / 4 || plan === -Math.PI / 4) box(x + Math.cos(a) * R, z + Math.sin(a) * R, H + (plan > 0 ? 0.7 : -0.7), 0.14, 0.09, 0.14, '#8b9296')
      else box(x + Math.cos(a) * R * Math.cos(plan), z + Math.cos(a) * R * Math.sin(plan), H + Math.sin(a) * R, 0.12, 0.12, 0.12, '#8b9296')
    }
    for (const [dx, dh, dz, t] of [[-0.6, 0.7, 0.2, 0.3], [0.5, 0.2, -0.4, 2.2], [-0.2, -0.5, 0.5, 4], [0.7, 0.9, 0.3, 1.4], [0, -1.1, -0.2, 5.3]]) {
      box(x + dx!, z + dz!, H + dh!, 1.5, 0.3, 0.22, '#66757f', t!)
      box(x + dx!, z + dz!, H + dh! + 0.26, 0.3, 0.28, 0.06, '#55646e', t!)
      box(x + dx! - Math.cos(t!) * 0.82, z + dz! + Math.sin(t!) * 0.82, H + dh! + 0.08, 0.16, 0.55, 0.06, '#55646e', t!)
    }
    for (const p of [[205,760], [250,735], [300,712]]) { const [fx, fz] = at(p); mesh.boxes.push([fx, y(fx, fz, 4.5), fz, 0.1, 9, 0.1, 0, '#d5d8da']) }
  }
}

function equipements(sector: Sector) {
  const place = ([x, z]: P) => ({ x, y: surfaceAt(sector, x, z), z })
  return {
    trees: poly([420,200, 560,300, 430,360, 300,180]).map((p, i) => ({ ...place(p), size: 1.25, kind: 0, turn: i })), // grands arbres au nord-ouest
    lamps: [[640,1190, 0.6], [1215,1235, 3.2], [650,120, 0]].map(([u, v, angle]) => ({ ...place(at([u!, v!])), angle: angle!, real: true })),
    obstacles: [[...at(C), DOME.r / 20], [...at([272,945]), 0.8], [...at([842,340]), 0.1]] as Array<[number, number, number]>,
  }
}

export const g10: Giratoire = { centre: at(C), rayon: 36, secteur: '1201_14142', zebras: ZEBRAS, place: at, relief: RAISED, dessin, equipements }
