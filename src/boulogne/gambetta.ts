// Rond-point Gambetta (secteur 1202_14141) tracé à la main sur la BD ORTHO IGN 2021 (est : 2018 et 2024, à cause des ombres).
// Contours en points de l'image docs/gambetta/refs (90 m = 1800 points, soit 20 points par mètre). Précision : environ 0,5 m.
// Hauteurs, largeurs de traits et matières : estimées. Voir docs/PHASE1-5-GAMBETTA.md.
import { ShapeUtils, Vector2 } from 'three'
import { surfaceAt, type Sector } from './data.ts'
import { surfaceOf, type Mesh } from './batiments.ts'

export const SECTOR = '1202_14141', RADIUS = 36
const X0 = -219, Z0 = 65
type P = [number, number]
const at = ([u, v]: number[]): P => [X0 + u! / 20, Z0 + v! / 20]
const poly = (flat: number[]) => Array.from({ length: flat.length / 2 }, (_, i) => at([flat[i * 2]!, flat[i * 2 + 1]!]))
export const CENTRE = at([905, 890])
const circle = (r: number) => Array.from({ length: 64 }, (_, i): P => [CENTRE[0] + Math.cos(i / 32 * Math.PI) * r, CENTRE[1] + Math.sin(i / 32 * Math.PI) * r])

export const ASPHALT = poly([625,130, 750,130, 750,150, 795,250, 850,315, 885,390, 920,470, 950,515, 1000,550, 1040,560, 1120,600, 1190,660, 1220,700, 1330,610, 1420,540, 1500,480, 1620,400,
  1700,555, 1625,610, 1550,670, 1450,780, 1340,870, 1270,920, 1250,940, 1230,1000, 1200,1100, 1160,1170, 1150,1250, 1148,1375, 1160,1650, 1180,1800, 915,1800, 895,1750, 870,1650, 600,1650, 475,1250, 415,1050, 365,850, 350,650, 280,470, 260,380,
  330,340, 420,560, 485,650, 520,700, 560,715, 600,700, 640,665, 665,630, 678,600, 670,450, 655,350])

// surfaces en relief : contour, hauteur au-dessus de la chaussée (m), matière
export const RAISED: Array<{ name: string; ring: P[]; h: number; mat: string }> = [
  { name: 'trottoir nord-ouest', ring: poly([625,150, 655,350, 670,450, 678,600, 670,520, 620,520, 560,545, 510,590, 480,500, 520,300, 560,150]), h: 0.12, mat: 'pave_rouge' },
  { name: 'massif nord-ouest', ring: poly([678,600, 665,630, 640,665, 600,700, 560,715, 520,700, 485,650, 510,590, 560,545, 620,520, 670,520]), h: 0.14, mat: 'herbe' },
  { name: 'trottoir nord-est', ring: poly([750,150, 795,250, 850,315, 885,390, 920,470, 950,515, 1000,550, 1040,560, 1120,600, 1190,660, 1220,700, 1330,610, 1420,540, 1500,480, 1450,420, 1340,500, 1000,520, 950,330, 850,180]), h: 0.12, mat: 'pave_rouge' },
  { name: 'massif nord-est', ring: poly([1070,545, 1130,515, 1260,505, 1325,565, 1220,650, 1190,640, 1130,598]), h: 0.15, mat: 'herbe' },
  { name: 'trottoir sud de la branche nord-est', ring: poly([1700,555, 1625,610, 1550,670, 1450,780, 1340,870, 1370,905, 1490,805, 1590,700, 1730,590]), h: 0.12, mat: 'pave_rouge' },
  { name: 'accotement planté est', ring: poly([1270,920, 1250,940, 1230,1000, 1200,1100, 1160,1170, 1150,1250, 1235,1250, 1260,1100, 1320,950, 1340,870]), h: 0.12, mat: 'herbe' },
  { name: 'trottoir sud-est', ring: poly([1150,1250, 1148,1375, 1160,1650, 1180,1800, 1250,1800, 1225,1650, 1215,1375, 1235,1250]), h: 0.12, mat: 'pave_rouge' },
  { name: 'bande rouge sud-ouest', ring: poly([550,1030, 565,1050, 675,1150, 770,1250, 815,1310, 835,1425, 870,1650, 895,1750, 915,1800, 875,1800, 855,1750, 832,1650, 780,1425, 770,1350, 740,1270, 650,1165, 550,1065]), h: 0.04, mat: 'velo_rouge' },
  { name: 'îlot séparateur nord', ring: poly([750,415, 800,412, 832,500, 840,522, 770,550]), h: 0.12, mat: 'pave_rouge' },
  { name: 'îlot séparateur sud', ring: poly([938,1250, 1003,1250, 1005,1295, 950,1300]), h: 0.12, mat: 'pave_rouge' },
  { name: 'terre-plein planté sud', ring: poly([955,1415, 1030,1405, 1090,1620, 1105,1800, 1010,1800, 990,1650, 940,1560, 930,1450]), h: 0.16, mat: 'herbe' },
  { name: 'couronne pavée', ring: circle(10), h: 0.05, mat: 'pave_gres' },
  { name: 'pelouse centrale', ring: circle(7.65), h: 0.16, mat: 'herbe' },
  { name: 'jardinière centrale', ring: poly([848,805, 900,785, 968,975, 910,998]), h: 0.36, mat: 'allee' },
]

// marquages : bandes [x1, y1, x2, y2, largeur] en points de l'image
const stripes = (list: number[][], w: number) => list.map((s) => [...s, w])
const dots = (list: number[]) => poly(list).map((p) => ({ p }))
const ZEBRAS = [
  ...stripes([[670,342, 674,400], [697,340, 701,398], [722,338, 727,396]], 15),
  ...stripes([[792,330, 810,388], [820,328, 838,385], [850,325, 868,381]], 15),
  ...stripes([[830,1345, 843,1402], [858,1342, 869,1400], [883,1338, 895,1395], [910,1332, 925,1392], [935,1330, 948,1390]], 13),
  ...stripes([[1025,1315, 1032,1378], [1052,1311, 1060,1372], [1081,1307, 1089,1368], [1108,1302, 1115,1362], [1134,1297, 1142,1358]], 13),
  ...stripes([0, 1, 2, 3, 4, 5].map((i) => [1397 + 20 * i, 562 + 24 * i, 1440 + 21 * i, 530 + 24 * i]), 11),
  ...stripes([[542,1068, 560,1124], [520,1079, 539,1134], [492,1087, 510,1145], [467,1097, 487,1156], [440,1110, 460,1167], [420,1120, 442,1175]], 13),
]
const LINES = stripes([[755,560, 850,527], [920,1245, 1010,1235], [865,1285, 940,1560], [1075,1260, 1100,1400],
  // triangle peint de la branche nord-est (2024)
  [1225,740, 1445,630], [1445,630, 1250,810], [1250,810, 1225,740],
  // flèche de la voie sortante sud (forme estimée)
  [872,1425, 884,1485], [884,1500, 870,1475], [884,1500, 890,1470]], 3)
const GIVEWAY = dots([692,590, 710,581, 727,573, 745,566, 1140,1176, 1120,1188, 1099,1198, 1078,1207, 1059,1215, 1040,1222, 1020,1229, 540,918, 543,935, 546,952, 550,969, 554,985, 558,1000, 561,1015])
// zone peinte en blanc devant le parking ouest
const PAINTED = poly([435,765, 465,810, 550,835, 545,900, 530,915, 495,875])

export function inRing(ring: P[], x: number, z: number) {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const a = ring[i]!, b = ring[j]!
    if (a[1] > z !== b[1] > z && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit
  }
  return hit
}
// &gambetta=non : revoir le carrefour automatique
export const manualOn = (id: string) => id === SECTOR && !(typeof location !== 'undefined' && location.search.includes('gambetta=non'))
const SOUTH = poly([780,1560, 1270,1560, 1290,1800, 800,1800])
export const inZone = (id: string, x: number, z: number) => manualOn(id) && (Math.hypot(x - CENTRE[0], z - CENTRE[1]) < RADIUS || inRing(SOUTH, x, z))
// hauteur au-dessus de la chaussée de la surface en relief la plus haute sous le point
export const raisedAt = (x: number, z: number) => RAISED.reduce((h, r) => { if (!inRing(r.ring, x, z)) return h; const v = lowered(r, x, z); return v > h ? v : h }, 0)
// bordures abaissées à 2 cm au droit des passages piétons (pente d'environ un mètre)
export function lowered(r: { h: number; mat: string }, x: number, z: number, zebras: number[][] = ZEBRAS, place = at) {
  if (r.mat === 'herbe' || r.mat === 'allee' || r.h < 0.1) return r.h
  let d = Infinity
  for (const [x1, y1, x2, y2] of zebras) {
    const [ax, az] = place([x1!, y1!]), [bx, bz] = place([x2!, y2!]), dx = bx - ax, dz = bz - az
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1)))
    d = Math.min(d, Math.hypot(x - ax - dx * t, z - az - dz * t))
  }
  return 0.02 + (r.h - 0.02) * Math.max(0, Math.min(1, d - 0.8))
}

// --- détails vus sur les photos de rue (Panoramax, docs/gambetta/rue) et la photo aérienne : positions estimées à 1 m ---
// lampadaires à deux têtes : pied, orientation (radians)
const LAMPS = [[765,455, 1.9], [950,1262, 0.2], [770,1385, 0.4], [1190,1215, 0.6], [590,390, 0.1], [850,285, 0.5]]
// cédez-le-passage : pied, sens d'où viennent les voitures [dx, dz] ; flèche ronde bleue sur les îlots
const GIVE_SIGNS = [[662,565, 0,-1], [788,525, 0,-1], [962,1272, 0,1], [1228,672, 1,-0.7], [538,1045, -0.4,1]]
const KEEP_RIGHT = [[800,505, 0,-1], [975,1262, 0,1]]
const DIRECTIONS = [785,455]
const BOLLARDS = [[800,262, 845,320], [848,322, 882,392], [885,398, 915,468], [920,478, 948,520], [1285,912, 1395,822], [1405,812, 1560,678], [815,1318, 836,1425]]
const HEDGES = [[1085,545, 1135,522], [1135,522, 1255,512], [1255,512, 1310,562]]
const BUOY = [720,1750]
// places du parking ouest (voitures présentes sur la photo 2021 : leur présence varie en réalité)
const CARS = [[280,620], [285,665], [295,715], [315,780], [342,840], [377,890], [397,940], [417,992], [490,1180], [510,1235], [530,1320]]

export function details(sector: Sector) {
  const place = (u: number[]) => { const [x, z] = at(u); return { x, y: surfaceAt(sector, x, z), z } }
  const hedges = HEDGES.flatMap(([x1, y1, x2, y2]) => {
    const n = Math.ceil(Math.hypot(x2! - x1!, y2! - y1!) / 20)
    return Array.from({ length: n }, (_, i) => ({ ...place([x1! + (x2! - x1!) * (i + 0.5) / n, y1! + (y2! - y1!) * (i + 0.5) / n]), angle: Math.atan2(-(y2! - y1!), x2! - x1!), kind: 'haie' as const }))
  })
  // arbres : rangée relevée dans OpenStreetMap sur le terre-plein sud ; deux grands arbres du massif nord-ouest (photo aérienne)
  const row = [[-169.4, 137.6], [-168, 144], [-166.8, 150], [-165.7, 156]].map(([x, z]) => ({ x: x!, z: z! }))
  const big = [[360,330], [440,520]].map((u) => at(u)).map(([x, z]) => ({ x, z }))
  return {
    trees: [...row, ...big].map((q, i) => ({ ...q, y: surfaceAt(sector, q.x, q.z), size: i < row.length ? 0.95 : 1.15, kind: 1, turn: i })),
    hedges,
    cars: CARS.map((c, i) => ({ ...place(c), angle: 0.34, color: ['#e8e9ea', '#1d2430', '#d9dadb', '#26282c', '#e8e9ea', '#2f5d9c'][i % 6]! })),
    // deux lanternes dos à dos : un mât à deux têtes, avec la lumière de nuit du jeu
    lamps: LAMPS.flatMap(([u, v, angle]) => [0, Math.PI].map((turn) => ({ ...place([u!, v!]), angle: angle! + turn, real: true }))),
    obstacles: [
      ...LAMPS.map(([u, v]) => [...at([u!, v!]), 0.12] as [number, number, number]),
      ...[...GIVE_SIGNS, ...KEEP_RIGHT, DIRECTIONS].map(([u, v]) => [...at([u!, v!]), 0.08] as [number, number, number]),
      [...at(BUOY), 1.1] as [number, number, number],
    ],
  }
}
const ARROWS = [[1062,1478, 1056,1412, 6], [1056,1396, 1046,1424, 5], [1056,1396, 1068,1422, 5], [1112,1470, 1106,1420, 6], [1106,1420, 1082,1408, 6], [1074,1403, 1094,1394, 5], [1074,1403, 1092,1424, 5]]

export function triangles(ring: P[]) {
  return ShapeUtils.triangulateShape(ring.map((p) => new Vector2(p[0], p[1])), []).map((t) => t.map((i) => ring[i]!) as [P, P, P])
}

// outils de tracé partagés avec les autres giratoires (giratoires.ts) ; `baisse` = hauteur d'une bordure au droit des passages
export function pinceau(mesh: Mesh, sector: Sector, road: number, baisse: (r: { h: number; mat: string }, x: number, z: number) => number) {
  const y = (x: number, z: number, lift: number) => surfaceAt(sector, x, z) + road + lift
  const push = (name: string, points: number[][]) => {
    const s = surfaceOf(mesh, name)
    for (const p of points) { s.positions.push(...p); s.uvs.push(p[0]!, p[2]!); s.colors.push(1, 1, 1) }
  }
  // triangle tourné vers le haut, découpé tant qu'un côté dépasse 2 m pour suivre le relief
  const flat = (name: string, a: P, b: P, c: P, lift: number, kerb?: { h: number; mat: string }) => {
    const sides = [[a, b, c], [b, c, a], [c, a, b]].map((t) => ({ t, l: Math.hypot(t[0]![0] - t[1]![0], t[0]![1] - t[1]![1]) })).sort((p, q) => q.l - p.l)
    if (sides[0]!.l > 2) {
      const [p, q, r] = sides[0]!.t as [P, P, P], m: P = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
      flat(name, p, m, r, lift, kerb); flat(name, m, q, r, lift, kerb)
      return
    }
    const up = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0
    push(name, (up ? [a, b, c] : [a, c, b]).map(([x, z]) => [x, y(x, z, kerb ? baisse(kerb, x, z) : lift), z]))
  }
  const fill = (name: string, ring: P[], lift: number, kerb?: { h: number; mat: string }) => triangles(ring).forEach(([a, b, c]) => flat(name, a, b, c, lift, kerb))
  // surfaces en relief et leur bordure
  const relief = (list: Array<{ ring: P[]; h: number; mat: string }>) => { for (const r of list) {
    fill(r.mat, r.ring, r.h, r)
    // bordure : face verticale visible des deux côtés
    r.ring.forEach((a, i) => {
      const b = r.ring[(i + 1) % r.ring.length]!, steps = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 2) || 1
      for (let k = 0; k < steps; k++) {
        const [p, q] = [k, k + 1].map((n): P => [a[0] + (b[0] - a[0]) * n / steps, a[1] + (b[1] - a[1]) * n / steps]) as [P, P]
        const v = [[p[0], y(p[0], p[1], 0), p[1]], [q[0], y(q[0], q[1], 0), q[1]], [q[0], y(q[0], q[1], baisse(r, q[0], q[1])), q[1]], [p[0], y(p[0], p[1], baisse(r, p[0], p[1])), p[1]]]
        push('bordure', [v[0]!, v[1]!, v[2]!, v[0]!, v[2]!, v[3]!, v[0]!, v[2]!, v[1]!, v[0]!, v[3]!, v[2]!])
      }
    })
  } }
  const band = (a: P, b: P, width: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * width / 2, nz = (b[0] - a[0]) / l * width / 2
    flat('peinture', [a[0] + nx, a[1] + nz], [b[0] + nx, b[1] + nz], [b[0] - nx, b[1] - nz], 0.016)
    flat('peinture', [a[0] + nx, a[1] + nz], [b[0] - nx, b[1] - nz], [a[0] - nx, a[1] - nz], 0.016)
  }
  const box = (x: number, z: number, up: number, w: number, h: number, d: number, tone: string, turn = 0) => mesh.boxes.push([x, y(x, z, up), z, w, h, d, turn, tone])
  const board = (name: string, x: number, z: number, nx: number, nz: number, points: number[][]) => {
    // triangle vertical, tourné vers les voitures qui arrivent, visible des deux côtés
    const l = Math.hypot(nx, nz), tx = -nz / l, tz = nx / l, out = name === 'peinture' ? 0.012 : 0
    const v = points.map(([s, h]) => [x + tx * s! + nx / l * out, y(x, z, h!), z + tz * s! + nz / l * out])
    push(name, [v[0]!, v[1]!, v[2]!, v[0]!, v[2]!, v[1]!])
  }
  return { y, fill, relief, band, box, board }
}

export function gambetta(mesh: Mesh, sector: Sector, road: number) {
  const { y, fill, relief, band, box, board } = pinceau(mesh, sector, road, lowered)
  fill('asphalte', ASPHALT, 0.004)
  relief(RAISED)
  for (const [x1, y1, x2, y2, w] of [...ZEBRAS, ...LINES]) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  for (const { p } of GIVEWAY) band([p[0] - 0.22, p[1]], [p[0] + 0.22, p[1]], 0.4)
  fill('peinture', PAINTED, 0.016)
  for (const [x1, y1, x2, y2, w] of ARROWS) band(at([x1!, y1!]), at([x2!, y2!]), w! / 20)
  // places du parking : traits entre deux voitures voisines
  for (let i = 0; i < CARS.length; i++) for (const side of i === 0 || i === 8 ? [-1, 1] : [1]) {
    const [u, v] = CARS[i]!
    band(at([u! + side * 11 - 42, v! + side * 27 + 15]), at([u! + side * 11 + 42, v! + side * 27 - 15]), 0.1)
  }
  for (const [u, v, nx, nz] of GIVE_SIGNS) {
    const [x, z] = at([u!, v!])
    box(x, z, 1.1, 0.07, 2.2, 0.07, '#8d9297')
    board('velo_rouge', x, z, nx!, nz!, [[-0.45, 2.75], [0.45, 2.75], [0, 1.95]])
    board('peinture', x, z, nx!, nz!, [[-0.3, 2.66], [0.3, 2.66], [0, 2.13]])
  }
  for (const [u, v] of KEEP_RIGHT) {
    const [x, z] = at([u!, v!])
    box(x, z, 0.5, 0.06, 1, 0.06, '#8d9297')
    mesh.discs.push([x, y(x, z, 1.2), z, 0.55, 0.55, 0.55, 0, '#1f55a8'])
  }
  {
    // poteau directionnel de l'îlot nord (panneaux sans texte)
    const [x, z] = at(DIRECTIONS)
    box(x, z, 1.8, 0.12, 3.6, 0.12, '#4a4f55')
    for (let i = 0; i < 5; i++) box(x + 0.35, z, 3.5 - i * 0.34, 1.5, 0.28, 0.06, i ? '#e9ebec' : '#1f55a8', 0.3)
  }
  for (const [x1, y1, x2, y2] of BOLLARDS) {
    const n = Math.max(1, Math.round(Math.hypot(x2! - x1!, y2! - y1!) / 32))
    for (let i = 0; i <= n; i++) { const [x, z] = at([x1! + (x2! - x1!) * i / n, y1! + (y2! - y1!) * i / n]); box(x, z, 0.55, 0.09, 0.9, 0.09, '#26292d') }
  }
  {
    // bouée rouge de la place sud-ouest (silhouette simplifiée)
    const [x, z] = at(BUOY)
    box(x, z, 0.8, 1.9, 1.6, 1.9, '#b02a24')
    box(x, z, 2.1, 1.1, 1, 1.1, '#e8e4da')
    for (const s of [-0.4, 0.4]) { box(x + s, z, 3.6, 0.1, 2.2, 0.1, '#b02a24'); box(x, z + s, 3.6, 0.1, 2.2, 0.1, '#b02a24') }
    box(x, z, 4.8, 1, 0.12, 1, '#b02a24')
  }
  // hautes graminées de la jardinière (Street View juin 2025) : brins fins, serrés
  for (let i = 0; i < 420; i++) {
    const t = (i % 30) / 29, k = Math.floor(i / 30) / 13, jit = (i * 37 % 11) / 11 - 0.5
    // entre les quatre coins de la jardinière
    const [x, z] = at([(862 + 40 * k) * (1 - t) + (915 + 40 * k) * t + jit * 6, (820 - 18 * k) * (1 - t) + (978 - 16 * k) * t + jit * 8])
    mesh.boxes.push([x, y(x, z, 0.75 + jit * 0.2), z, 0.045, 0.8 + jit * 0.4, 0.045, i, ['#7a8a45', '#8e9a58', '#a7a66c', '#6c7c3c'][i % 4]!])
  }
  // flèches bleues au bord de la pelouse et petit panneau blanc
  for (const a of [-Math.PI / 2, 0.35, Math.PI * 0.6, Math.PI * 1.1]) {
    const x = CENTRE[0] + Math.cos(a) * 7, z = CENTRE[1] + Math.sin(a) * 7, turn = Math.atan2(Math.cos(a), Math.sin(a))
    box(x, z, 0.5, 0.08, 1, 0.08, '#6f757b')
    box(x, z, 1.1, 0.55, 0.55, 0.05, '#1f55a8', turn)
    box(x, z, 1.1, 0.34, 0.08, 0.07, '#f2f4f6', turn)
  }
  box(CENTRE[0] + 1.5, CENTRE[1] + 6, 0.55, 0.08, 1.1, 0.08, '#2b2f33')
  box(CENTRE[0] + 1.5, CENTRE[1] + 6, 1.15, 0.5, 0.4, 0.04, '#e9e9e4')
}
