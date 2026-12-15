// Réseau ferroviaire ACTUEL de Boulogne-sur-Mer et des communes voisines.
// Données : public/data/boulogne/rails-actuel.json (OpenStreetMap, voies railway=rail ; voir tools/boulogne/rails-actuel.mjs).
// Chaque voie est lissée, posée sur le relief, puis construite par cases de 250 m dès que le sol de la case est chargé :
// ballast, deux rails à profil réel (écartement 1,435 m), traverses béton (près de la caméra), passages à niveau affleurants,
// ponts (tablier à altitude interpolée entre les culées, piles si le vide dépasse 2 m), quais, heurtoirs, signaux, portails de tunnel.
// Pas dessinés : tunnels (sous terre), lames et cœurs d'aiguillage, barrières de passage à niveau.
import * as THREE from 'three'

type Voie = { id: number; t: string; b: number; tn: number; e: number; ns: number[]; pts: number[] }
type Ponct = { id: number; x: number; z: number; rx?: number; rz?: number; w?: number; bar?: string; feu?: number } // passage à niveau : route (rx, rz, w), type de barrière (bar) et feux (feu) d'après IGN et OpenStreetMap
type Quai = { id: number; pts: number[]; ferme: boolean }
type Donnees = { voies: Voie[]; aig: Ponct[]; heur: Ponct[]; sig: Ponct[]; pn: Ponct[]; quais: Quai[] }
type Dense = { x: number; z: number; s: number }
type Vo = { v: Voie; d: Dense[]; raw: number[]; dpn: number[]; long: number }
type Seg = { vo: Vo; a: number; e: number }
type Tampons = Record<string, Maillage>
type Br = { vo: Vo; i0: number; dir: 1 | -1 } // branche d'un appareil : voie, station du nœud, sens de marche depuis le nœud
type Appareil = { fx?: number; fz?: number; id: number; x: number; z: number; genre: string; etat: string; cote: number; angle: number; rf: number; br: Br[]; entree?: Br; droite?: Br; devie?: Br; lames?: [number, number]; zone: Record<number, [number, number]> }
type Case = { app: Appareil[]; segs: Seg[]; ponct: ((M: Tampons) => boolean)[]; fait: boolean; meshes: THREE.Mesh[]; traverses: THREE.InstancedMesh | null; centre: [number, number]; audit: number[] }

const PAS = 2.5 // espacement des stations (m)
const CASE = 250 // taille d'une case (alignée sur les secteurs, qui commencent à -3250, multiple de 250)
const ORIGINE_CASE = -3250
const ECART = 0.7175 // demi-entraxe des rails (écartement 1,435 m)
const R_RAILS = 1100 // distance d'affichage des cases (m)
const R_TRAVERSES = 170 // distance d'affichage des traverses 3D (m)
const R_DETAIL = 500 // distance d'affichage des petits détails (caténaires, mâts de signaux, balustrades, bandes) : au-delà, seuls ballast, rails, béton et pierre restent
const DETAIL = new Set(['acier', 'blanc', 'noir', 'rouge', 'coeur'])
const R_PN = 3.8 // rayon d'effet d'un passage à niveau (m)
const H_BALLAST = 0.1 // dessus de ballast au-dessus du sol lissé
const H_TRAVERSE = 0.14 // dessus de traverse (elle dépasse de 4 cm du ballast)
const yawDe = (dx: number, dz: number) => Math.atan2(-dx, -dz) // rotation Y qui met l'axe x d'une boîte selon la normale latérale (-dz, dx) d'une voie de direction (dx, dz)

// profil d'un rail UIC60 simplifié : [latéral, hauteur au-dessus du dessus de traverse]
const RAIL: [number, number][] = [[-0.075, 0], [0.075, 0], [0.075, 0.025], [0.011, 0.04], [0.011, 0.13], [0.036, 0.14], [0.036, 0.172], [-0.036, 0.172], [-0.036, 0.14], [-0.011, 0.13], [-0.011, 0.04], [-0.075, 0.025]]
const BALLAST: [number, number][] = [[-2.6, -0.55], [-1.9, 0], [1.9, 0], [2.6, -0.55]]

type Station = { x: number; y: number; z: number; nx: number; nz: number; s: number }
class Maillage {
  pos: number[] = []; idx: number[] = []; uv: number[] = []
  get vide() { return this.pos.length === 0 }
  // balayage d'un profil [latéral, hauteur] le long des stations
  balayer(st: Station[], profil: [number, number][], ferme: boolean, decal = 0, hBase = 0, uvLong = 0) {
    const k = profil.length, b0 = this.pos.length / 3
    for (const p of st) for (let j = 0; j < k; j++) { const [u, h] = profil[j]!; this.pos.push(p.x + p.nx * (u + decal), p.y + hBase + h, p.z + p.nz * (u + decal)); if (uvLong) this.uv.push((u + 3) / 3, p.s / uvLong) }
    const segs = ferme ? k : k - 1
    for (let i = 0; i + 1 < st.length; i++) for (let j = 0; j < segs; j++) { const a = b0 + i * k + j, b = b0 + i * k + ((j + 1) % k), c = a + k, d = b + k; this.idx.push(a, c, b, b, c, d) }
  }
  // comme balayer, avec un facteur de largeur et de hauteur propre à chaque station (lames d'aiguille effilées)
  balayerEffile(st: Station[], profil: [number, number][], decal: number, hBase: number, f: (i: number) => [number, number], uvLong = 0) {
    const k = profil.length, b0 = this.pos.length / 3
    st.forEach((p, i) => { const [su, sh] = f(i); for (const [u, h] of profil) { this.pos.push(p.x + p.nx * (u * su + decal), p.y + hBase + h * sh, p.z + p.nz * (u * su + decal)); if (uvLong) this.uv.push((u + 3) / 3, p.s / uvLong) } })
    for (let i = 0; i + 1 < st.length; i++) for (let j = 0; j < k; j++) { const a = b0 + i * k + j, b = b0 + i * k + ((j + 1) % k), c = a + k, d = b + k; this.idx.push(a, c, b, b, c, d) }
  }
  // prisme vertical sur un polygone convexe (cœurs d'aiguillage)
  prisme(pts: [number, number][], y0: number, y1: number) {
    const b0 = this.pos.length / 3, n = pts.length
    for (const [x, z] of pts) this.pos.push(x, y0, z, x, y1, z)
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, a = b0 + 2 * i, b = b0 + 2 * j; this.idx.push(a, a + 1, b, b, a + 1, b + 1) }
    for (let i = 1; i + 1 < n; i++) this.idx.push(b0 + 1, b0 + 2 * i + 1, b0 + 2 * i + 3)
  }
  // boîte dont l'axe x local est tourné de yaw (même convention que les traverses : yaw = atan2(-nz, nx) donne l'axe x selon la normale latérale)
  boite(cx: number, cy: number, cz: number, lx: number, ly: number, lz: number, yaw: number) {
    const co = Math.cos(yaw), si = Math.sin(yaw), b0 = this.pos.length / 3
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * lx / 2, z = sz * lz / 2; this.pos.push(cx + x * co + z * si, cy + sy * ly / 2, cz - x * si + z * co) }
    for (const q of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) this.idx.push(b0 + q[0]!, b0 + q[1]!, b0 + q[2]!, b0 + q[0]!, b0 + q[2]!, b0 + q[3]!)
  }
  // tube carré entre deux points (fils de caténaire, consoles, tirants)
  tube(ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number) {
    const dx = bx - ax, dy = by - ay, dz = bz - az, l = Math.hypot(dx, dy, dz) || 1
    let ux = -dz, uz = dx; const ul = Math.hypot(ux, uz); if (ul < 1e-6) { ux = 1; uz = 0 } else { ux /= ul; uz /= ul }
    const vx = (dy * uz) / l, vy = (dz * ux - dx * uz) / l, vz = (-dy * ux) / l, b0 = this.pos.length / 3
    for (const [x, y, z] of [[ax, ay, az], [bx, by, bz]] as const) for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) this.pos.push(x + (ux * su + vx * sv) * r, y + vy * sv * r, z + (uz * su + vz * sv) * r)
    for (let k = 0; k < 4; k++) { const a = b0 + k, b = b0 + (k + 1) % 4, c = a + 4, d = b + 4; this.idx.push(a, c, b, b, c, d) }
  }
  // balayage à arêtes vives : sommets propres à chaque côté du profil (ombrage plat par face), UV en mètres / 2 (tablier, parapets en béton ou pierre)
  balayerDur(st: Station[], profil: [number, number][], decal = 0) {
    const k = profil.length
    let u0 = 0
    for (let j = 0; j < k; j++) {
      const [ua, ha] = profil[j]!, [ub, hb] = profil[(j + 1) % k]!, b0 = this.pos.length / 3, lj = Math.hypot(ub - ua, hb - ha)
      for (const p of st) { for (const [u, h] of [[ua, ha], [ub, hb]] as const) this.pos.push(p.x + p.nx * (u + decal), p.y + h, p.z + p.nz * (u + decal)); this.uv.push(u0 / 2, p.s / 2, (u0 + lj) / 2, p.s / 2) }
      for (let i = 0; i + 1 < st.length; i++) { const a = b0 + 2 * i, b = a + 1, c = a + 2, d = a + 3; this.idx.push(a, c, b, b, c, d) }
      u0 += lj
    }
  }
  // face plane à quatre sommets (a b c d dans l'ordre), UV en mètres / 2
  face(a: readonly number[], b: readonly number[], c: readonly number[], d: readonly number[], lu: number, lv: number) {
    const b0 = this.pos.length / 3
    this.pos.push(...a, ...b, ...c, ...d); this.uv.push(0, 0, lu / 2, 0, lu / 2, lv / 2, 0, lv / 2); this.idx.push(b0, b0 + 1, b0 + 2, b0, b0 + 2, b0 + 3)
  }
  geometrie(avecUv: boolean) {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setIndex(this.idx)
    if (avecUv && this.uv.length) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2))
    g.computeVertexNormals(); g.computeBoundingSphere()
    return g
  }
}

function texBallast() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#7d7a74'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 7000; i++) { const v = 85 + Math.random() * 90; g.fillStyle = `rgb(${v},${v - 2},${v - 8})`; const s = 2 + Math.random() * 3; g.fillRect(Math.random() * 256, Math.random() * 256, s, s) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// béton de tablier : gris tacheté, coulures sombres verticales, joints de banchage tous les 64 px (générique, non copié d'une photo)
function texTablier() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#9a978f'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 6000; i++) { const v = 130 + Math.random() * 50; g.fillStyle = `rgb(${v},${v - 2},${v - 6})`; const t = 1 + Math.random() * 3; g.fillRect(Math.random() * 256, Math.random() * 256, t, t) }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,58,52,${0.05 + Math.random() * 0.1})`; g.fillRect(Math.random() * 256, Math.random() * 120, 1 + Math.random() * 3, 30 + Math.random() * 130) }
  g.fillStyle = 'rgba(50,48,44,0.35)'; for (const x of [0, 128]) g.fillRect(x, 0, 2, 256); g.fillRect(0, 0, 256, 2)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// maçonnerie : assises de 40 cm de haut (128 px = 2 m de côté), pierres de 60 à 110 cm, joints sombres, teintes variées
function texPierre() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#55504a'; g.fillRect(0, 0, 256, 256)
  for (let r = 0; r < 10; r++) {
    let x = -((r * 37) % 60)
    while (x < 256) { const w = 38 + Math.random() * 30, v = 120 + Math.random() * 45; g.fillStyle = `rgb(${v + 6},${v},${v - 14})`; g.fillRect(x + 1, r * 25.6 + 1, w - 2, 23.6); x += w }
  }
  for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(40,36,30,${Math.random() * 0.15})`; g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// moellons irréguliers gris (revêtement de talus, boulevard Beaucerf : Street View sept. 2020, pierres brutes grises de 20 à 60 cm, joints sombres, lichens verdâtres)
function texMoellons() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#3d3b37'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 150; i++) {
    const cx = Math.random() * 256, cy = Math.random() * 256, r = 11 + Math.random() * 15, v = 105 + Math.random() * 60, k = Math.random() < 0.18
    g.fillStyle = k ? `rgb(${v * 0.75},${v * 0.85},${v * 0.62})` : `rgb(${v},${v - 3},${v - 10})`
    for (const [ox, oy] of [[0, 0], [-256, 0], [256, 0], [0, -256], [0, 256]]) { g.beginPath(); const n = 6 + ((Math.random() * 3) | 0); for (let j = 0; j < n; j++) { const a = (j / n) * Math.PI * 2, rr = r * (0.7 + Math.random() * 0.4); g.lineTo(cx + ox + Math.cos(a) * rr * 1.25, cy + oy + Math.sin(a) * rr * 0.85) } g.closePath(); g.fill() }
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// herbe rase, terre et touffes : talus de tranchée
function texTalus() {
  const c = document.createElement('canvas'); c.width = c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#61703f'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 5000; i++) { const r = Math.random(), v = 60 + Math.random() * 70; g.fillStyle = r < 0.7 ? `rgb(${v * 0.62},${v * 0.9},${v * 0.38})` : `rgb(${v * 0.95},${v * 0.82},${v * 0.55})`; const t = 2 + Math.random() * 4; g.fillRect(Math.random() * 256, Math.random() * 256, t, t) }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// Hermite : la courbe passe par tous les points de la voie, tangentes tirées des voisins
function densifier(pts: number[]): Dense[] {
  const n = pts.length / 2, P = (i: number) => [pts[2 * i]!, pts[2 * i + 1]!] as const
  const dir = (i: number) => { const a = P(Math.max(0, i - 1)), b = P(Math.min(n - 1, i + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const }
  const out: Dense[] = [{ x: pts[0]!, z: pts[1]!, s: 0 }]
  let s = 0
  for (let i = 0; i + 1 < n; i++) {
    const a = P(i), b = P(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue
    const ta = dir(i), tb = dir(i + 1), k = Math.max(1, Math.round(L / PAS))
    for (let j = 1; j <= k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2
      const x = h00 * a[0] + h10 * L * ta[0] + h01 * b[0] + h11 * L * tb[0], z = h00 * a[1] + h10 * L * ta[1] + h01 * b[1] + h11 * L * tb[1]
      const q = out[out.length - 1]!; s += Math.hypot(x - q.x, z - q.z)
      out.push({ x, z, s })
    }
  }
  return out
}

export async function chargerRails(scene: THREE.Scene, groundAt: (x: number, z: number) => number | null) {
  const data = (await (await fetch('/data/boulogne/rails-actuel.json')).json()) as Donnees
  // secteurs réellement présents dans le jeu : le réseau déborde au sud et à l'est, ces cases ne seront jamais construites
  const manifeste = (await (await fetch('/data/boulogne/manifest.json')).json()) as { tiles: { x: number; z: number }[] }
  const tuiles = new Set(manifeste.tiles.map((t) => `${t.x},${t.z}`))
  const tuileExiste = (x: number, z: number) => tuiles.has(`${Math.floor((x + 3250) / 500) * 500 - 3250},${Math.floor((z + 3250) / 500) * 500 - 3250}`)
  const std = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: 0, ...o })
  const mats: Record<string, THREE.Material> = {
    ballast: std({ color: 0xffffff, roughness: 1, envMapIntensity: 0.25, map: texBallast() }),
    talus: std({ color: 0xffffff, roughness: 1, envMapIntensity: 0.2, map: texTalus() }),
    rail: std({ color: 0x7a6f68, roughness: 0.45, metalness: 0.7, envMapIntensity: 0.6 }),
    tablier: std({ color: 0xffffff, roughness: 0.92, envMapIntensity: 0.25, emissive: 0x2a2825, map: texTablier() }),
    moellons: std({ color: 0xffffff, roughness: 1, envMapIntensity: 0.15, map: texMoellons() }),
    culee: std({ color: 0xffffff, roughness: 0.95, envMapIntensity: 0.2, emissive: 0x2a2825, map: texPierre() }),
    beton: std({ color: 0xaaa69d, roughness: 0.9, envMapIntensity: 0.25 }),
    coeur: std({ color: 0x7c7f83, roughness: 0.4, metalness: 0.8, envMapIntensity: 0.6 }),
    acier: std({ color: 0x474b50, roughness: 0.6, metalness: 0.5, envMapIntensity: 0.4 }),
    pierre: std({ color: 0x8a7f72, roughness: 0.95, envMapIntensity: 0.2 }),
    lame: std({ color: 0xb4b6b8, roughness: 0.3, metalness: 0.85, envMapIntensity: 0.7 }),
    noir: std({ color: 0x0c0c0e, roughness: 1 }),
    rouge: std({ color: 0xb02020, roughness: 0.7 }),
    blanc: std({ color: 0xe6e6e2, roughness: 0.7 }),
    bois: std({ color: 0x7a5a3a, roughness: 0.85 }),
    feuRouge: std({ color: 0x300000, emissive: 0xff2010, emissiveIntensity: 1.4 }),
    feuVert: std({ color: 0x002a10, emissive: 0x10ff60, emissiveIntensity: 1.0 }),
  }
  const traverseGeo = new THREE.BoxGeometry(2.6, 0.2, 0.26)
  const traverseMat = new THREE.MeshStandardMaterial({ color: 0x9d9990, roughness: 0.95, metalness: 0, envMapIntensity: 0.2 })

  // préparation (sans sol) : voies densifiées, distance aux passages à niveau, découpe en cases
  const cases = new Map<string, Case>()
  const caseDe = (x: number, z: number) => {
    const cx = Math.floor((x - ORIGINE_CASE) / CASE), cz = Math.floor((z - ORIGINE_CASE) / CASE), k = `${cx},${cz}`
    let c = cases.get(k)
    if (!c) { c = { app: [], segs: [], ponct: [], fait: false, meshes: [], traverses: null, centre: [ORIGINE_CASE + (cx + 0.5) * CASE, ORIGINE_CASE + (cz + 0.5) * CASE], audit: [] }; cases.set(k, c) }
    return c
  }
  const vos: Vo[] = []
  for (const v of data.voies) {
    const d = densifier(v.pts); if (d.length < 2) continue
    const dpn = d.map((p) => { let m = 99; for (const q of data.pn) { const e = Math.hypot(p.x - q.x, p.z - q.z); if (e < m) m = e } return m })
    const vo: Vo = { v, d, raw: d.map(() => NaN), dpn, long: d[d.length - 1]!.s }
    vos.push(vo)
    if (v.tn) continue // tunnel : rien à dessiner (les portails sont traités plus bas)
    let a = 0, ca = caseDe(d[0]!.x, d[0]!.z)
    for (let i = 1; i < d.length; i++) {
      const ci = caseDe(d[i]!.x, d[i]!.z)
      if (ci !== ca) { ca.segs.push({ vo, a, e: i }); a = i; ca = ci } // la station i sert de jonction : elle termine le segment et commence le suivant
    }
    if (a < d.length - 1) ca.segs.push({ vo, a, e: d.length - 1 })
  }
  const sol = (vo: Vo, i: number) => { if (Number.isNaN(vo.raw[i]!)) { const g = groundAt(vo.d[i]!.x, vo.d[i]!.z); if (g !== null) vo.raw[i] = g } return vo.raw[i]! }

  // hauteurs lissées (extrémités fixées sur le sol réel, donc identiques des deux côtés d'une jonction ; ponts : interpolation entre culées)
  const hauteurs = (vo: Vo, a: number, e: number): number[] | null => {
    const n = vo.d.length, out: number[] = []
    if (vo.v.b) { const y0 = sol(vo, 0), y1 = sol(vo, n - 1); if (Number.isNaN(y0) || Number.isNaN(y1)) return null; for (let i = a; i <= e; i++) out.push(y0 + (y1 - y0) * (vo.d[i]!.s / (vo.long || 1))); return out }
    for (let i = Math.max(0, a - 3); i <= Math.min(n - 1, e + 3); i++) if (Number.isNaN(sol(vo, i)) && tuileExiste(vo.d[i]!.x, vo.d[i]!.z)) return null
    let dernier = NaN
    for (let i = a; i <= e; i++) {
      if (Number.isNaN(vo.raw[i]!)) { // station dans un secteur absent du jeu : on garde la hauteur de la précédente
        if (Number.isNaN(dernier)) { for (let j = i + 1; j <= e && Number.isNaN(dernier); j++) if (!Number.isNaN(vo.raw[j]!)) dernier = vo.raw[j]! }
        out.push(Number.isNaN(dernier) ? 0 : dernier); continue
      }
      dernier = vo.raw[i]!
      const s = vo.d[i]!.s, w = Math.min(1, Math.min(s, vo.long - s) / 8)
      let t = 0, k = 0
      for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) { const c = 1 - Math.abs(vo.d[j]!.s - s) / 9; if (c > 0 && !Number.isNaN(vo.raw[j]!)) { t += vo.raw[j]! * c; k += c } }
      let y = vo.raw[i]! + (t / k - vo.raw[i]!) * w
      // crête étroite (pont routier ou route en remblai comptés dans le relief) : plafonnée à 0,6 m au-dessus de la corde entre les points situés à 35 m de part et d'autre
      let jm = i, jp = i; while (jm > 0 && s - vo.d[jm]!.s < 35) jm--; while (jp < n - 1 && vo.d[jp]!.s - s < 35) jp++
      if (s - vo.d[jm]!.s > 30 && vo.d[jp]!.s - s > 30 && !Number.isNaN(vo.raw[jm]!) && !Number.isNaN(vo.raw[jp]!)) {
        const u = (s - vo.d[jm]!.s) / (vo.d[jp]!.s - vo.d[jm]!.s), corde = vo.raw[jm]! + (vo.raw[jp]! - vo.raw[jm]!) * u
        if (y > corde + 0.6) y = corde + 0.6
      }
      out.push(y)
    }
    return out
  }
  const tangente = (vo: Vo, x: number, z: number) => { // direction de la voie au point le plus proche
    let bi = 0, bd = 1e9; for (let i = 0; i < vo.d.length; i++) { const e = Math.hypot(vo.d[i]!.x - x, vo.d[i]!.z - z); if (e < bd) { bd = e; bi = i } }
    const a = vo.d[Math.max(0, bi - 1)]!, b = vo.d[Math.min(vo.d.length - 1, bi + 1)]!, l = Math.hypot(b.x - a.x, b.z - a.z) || 1
    return { dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, i: bi }
  }
  const avecNoeud = (id: number) => vos.find((q) => q.v.ns.includes(id))

  // ===== APPAREILS DE VOIE (aiguillages) =====
  // OpenStreetMap ne donne ni le type, ni le côté, ni la position des lames : tout est déduit de la géométrie des voies (nombre de branches, angles).
  // On ne modifie aucun tracé : les 4 rails des deux voies existent déjà ; on retire seulement les rails ordinaires de la zone des lames (remplacés par des lames effilées)
  // et les traverses ordinaires de la zone de l'appareil (remplacées par des traverses longues), puis on ajoute cœur, ailes, contre-rails et plaques.
  // Rien n'est animé et aucune commande n'est dessinée : la position des lames et le mécanisme ne sont pas documentés (lames dessinées en position « directe », par convention).
  const detail = new URLSearchParams(location.search).get('aiguilles') !== 'non' // &aiguilles=non : sans le détail des appareils (comparaisons avant/après)
  const LAME = 6.5 // longueur des lames (m)
  const ECART_VOIE = 2 * ECART // distance entre axes de deux voies dont les rails intérieurs se croisent au cœur
  const nrm = (a: number) => ((a + 3 * Math.PI) % (2 * Math.PI)) - Math.PI
  const echant = (b: Br, r: number) => { // point et direction à la distance r (m) du nœud, le long de la branche
    const d = b.vo.d, s0 = d[b.i0]!.s
    let i = b.i0
    while (i + b.dir >= 0 && i + b.dir < d.length && Math.abs(d[i + b.dir]!.s - s0) < r) i += b.dir
    const a = d[i]!, c = d[Math.max(0, Math.min(d.length - 1, i + b.dir))]!, sa = Math.abs(a.s - s0), sc = Math.abs(c.s - s0), L = Math.hypot(c.x - a.x, c.z - a.z) || 1
    const t = sc > sa ? Math.min(1, Math.max(0, (r - sa) / (sc - sa))) : 0
    return { x: a.x + (c.x - a.x) * t, z: a.z + (c.z - a.z) * t, dx: (c.x - a.x) / L, dz: (c.z - a.z) / L }
  }
  const longBr = (b: Br) => Math.abs(b.vo.d[b.dir > 0 ? b.vo.d.length - 1 : 0]!.s - b.vo.d[b.i0]!.s)
  const idxA = (b: Br, r: number) => { // dernière station à au plus r du nœud
    const d = b.vo.d, s0 = d[b.i0]!.s; let i = b.i0
    while (i + b.dir >= 0 && i + b.dir < d.length && Math.abs(d[i + b.dir]!.s - s0) <= r) i += b.dir
    return i
  }
  const plageBr = (b: Br, r: number): [number, number] => { const i = idxA(b, r); return [Math.min(b.i0, i), Math.max(b.i0, i)] }
  const zoneLames = new Map<number, [number, number][]>(), zoneTrav = new Map<number, [number, number][]>()
  const ajoute = (m: Map<number, [number, number][]>, id: number, r: [number, number]) => { const l = m.get(id) ?? []; l.push(r); m.set(id, l) }
  const profils = new Map<number, { r: number; rho: number; dl: number }[]>()
  const appareils: Appareil[] = [], faits = new Set<number>()
  for (const a of data.aig) {
    const br: Br[] = []
    for (const vo of vos) {
      if (vo.v.tn || !vo.v.ns.includes(a.id)) continue
      let i0 = 0, bd = 1e9; for (let i = 0; i < vo.d.length; i++) { const e = Math.hypot(vo.d[i]!.x - a.x, vo.d[i]!.z - a.z); if (e < bd) { bd = e; i0 = i } }
      if (bd > 0.5) continue
      for (const dir of [-1, 1] as const) if (i0 + dir >= 0 && i0 + dir < vo.d.length) { const b = { vo, i0, dir }; if (longBr(b) > 3) br.push(b) }
    }
    const ap: Appareil = { id: a.id, x: a.x, z: a.z, genre: '', etat: '', cote: 0, angle: 0, rf: 0, br, zone: {} }
    const ang = br.map((b) => { const t = echant(b, 12); return Math.atan2(t.dz, t.dx) })
    if (br.length === 3) {
      let best = 0, bs = 1e9
      for (let i = 0; i < 3; i++) { const sep = Math.abs(nrm(ang[(i + 1) % 3]! - ang[(i + 2) % 3]!)); if (sep < bs) { bs = sep; best = i } }
      const b1 = br[(best + 1) % 3]!, b2 = br[(best + 2) % 3]!, dev = (b: Br) => Math.abs(nrm(ang[br.indexOf(b)]! - ang[best]! - Math.PI))
      const [droite, devie] = dev(b1) <= dev(b2) ? [b1, b2] : [b2, b1]
      ap.entree = br[best]; ap.droite = droite; ap.devie = devie; ap.angle = Math.round(Math.abs(nrm(ang[br.indexOf(devie)]! - ang[br.indexOf(droite)]!)) * 1800 / Math.PI) / 10
      if (dev(b1) > 1.2 || dev(b2) > 1.2) { ap.genre = 'aiguillage simple (3 branches)'; ap.etat = 'Non reconstruit : branches incohérentes (aucune ne prolonge l\'entrée)'; appareils.push(ap); caseDe(a.x, a.z).app.push(ap); continue }
      // décalage latéral de la voie déviée par rapport à la voie directe, jusqu'au point où les rails intérieurs se croisent (décalage = 1,435 m) : c'est la position du cœur
      const R = 100, Ls = Math.min(longBr(droite), R), Ld = Math.min(longBr(devie), R), S: ReturnType<typeof echant>[] = []
      for (let r = 0; r <= Ls; r += 0.25) S.push(echant(droite, r))
      const prof: { r: number; rho: number; dl: number }[] = []
      for (let r = 1; r <= Ld; r += 1) { const P = echant(devie, r); let bi = 0, bd2 = 1e9; S.forEach((q, i) => { const e = (q.x - P.x) ** 2 + (q.z - P.z) ** 2; if (e < bd2) { bd2 = e; bi = i } }); const q = S[bi]!; prof.push({ r, rho: bi * 0.25, dl: (P.x - q.x) * -q.dz + (P.z - q.z) * q.dx }) }
      profils.set(a.id, prof)
      const ref = prof[Math.min(prof.length - 1, 11)]
      ap.genre = 'aiguillage simple (3 branches)'
      if (!ref || Math.abs(ref.dl) < 0.05) { ap.etat = 'Non reconstruit : voie déviée trop courte pour situer le cœur'; appareils.push(ap); caseDe(a.x, a.z).app.push(ap); continue }
      ap.cote = Math.sign(ref.dl)
      let k = prof.findIndex((q) => Math.abs(q.dl) >= ECART_VOIE)
      if (k < 1) { ap.etat = 'Non reconstruit : divergence trop lente dans les données (cœur au-delà de ' + Math.round(Ld) + ' m)'; appareils.push(ap); caseDe(a.x, a.z).app.push(ap); continue }
      const p0 = prof[k - 1]!, p1 = prof[k]!, f = (ECART_VOIE - Math.abs(p0.dl)) / ((Math.abs(p1.dl) - Math.abs(p0.dl)) || 1)
      ap.rf = Math.round((p0.r + (p1.r - p0.r) * f) * 10) / 10
      { const F0 = echant(devie, ap.rf); ap.fx = F0.x + F0.dz * ap.cote * ECART; ap.fz = F0.z - F0.dx * ap.cote * ECART }
      if (ap.rf > 45) { ap.etat = 'Non reconstruit : divergence trop lente dans les données (cœur à ' + ap.rf + ' m, géométrie OpenStreetMap probablement imprécise)'; appareils.push(ap); caseDe(a.x, a.z).app.push(ap); continue }
      ap.etat = 'Reconstruit : lames, cœur, contre-rails, traverses longues (lames en position directe, mécanisme non documenté)'
      ap.lames = plageBr(devie, LAME)
      if (detail) ajoute(zoneLames, devie.vo.v.id, ap.lames)
      const rhoF = p0.rho + (p1.rho - p0.rho) * f
      ap.zone[1] = plageBr(droite, rhoF + 3.6); if (detail) ajoute(zoneTrav, droite.vo.v.id, ap.zone[1])
      ap.zone[2] = plageBr(devie, ap.rf + 3.6); if (detail) ajoute(zoneTrav, devie.vo.v.id, ap.zone[2])
      ;(ap as Appareil & { rho: number }).rho = rhoF
    } else if (br.length === 4) {
      // 4 branches : un croisement ou une traversée-jonction aurait deux paires de branches alignées ; ici ce n'est le cas d'aucun nœud, ni les lames ni les cœurs ne sont documentés
      ap.genre = 'appareil complexe (4 branches)'; ap.etat = 'Non reconstruit : 4 branches non alignées deux à deux (traversée-jonction ou bretelle ; configuration non documentée)'
    } else {
      ap.genre = br.length === 0 ? 'hors des voies retenues' : br.length === 2 ? 'nœud à 2 branches (une seule voie visible)' : `appareil à ${br.length} branche(s)`
      ap.etat = 'Non reconstruit : ' + (br.length === 0 ? 'les voies de cet appareil ne sont pas dans le réseau reconstruit' : br.length === 2 ? 'la deuxième voie n\'existe pas dans les données retenues' : 'configuration non documentée')
    }
    appareils.push(ap); caseDe(a.x, a.z).app.push(ap)
  }
  const stationsDe = (vo: Vo, a: number, e: number, ys: number[]): Station[] => { // stations sans effet de passage à niveau (appareils)
    const st: Station[] = []
    for (let i = a; i <= e; i++) {
      const p = vo.d[i]!, q0 = vo.d[Math.max(0, i - 1)]!, q1 = vo.d[Math.min(vo.d.length - 1, i + 1)]!, dx = q1.x - q0.x, dz = q1.z - q0.z, l = Math.hypot(dx, dz) || 1
      st.push({ x: p.x, z: p.z, y: ys[i - a]! + H_BALLAST, nx: -dz / l, nz: dx / l, s: p.s })
    }
    return st
  }
  const batirAppareil = (ap: Appareil, M: Tampons, trav: number[], vu: Set<string>): boolean => {
    if (!detail || !ap.etat.startsWith('Reconstruit')) return true
    const hBase = H_TRAVERSE - H_BALLAST, tete = 0.172
    const S = ap.droite!, D = ap.devie!, rho = (ap as Appareil & { rho: number }).rho, side = ap.cote
    const [sl, sh] = plageBr(S, rho + 8), [dl, dh] = plageBr(D, ap.rf + 8)
    const ysS = hauteurs(S.vo, sl, sh), ysD = hauteurs(D.vo, dl, dh); if (!ysS || !ysD) return false
    const yAt = (b: Br, ys: number[], lo: number, r: number) => {
      const d = b.vo.d, s0 = d[b.i0]!.s; let i = b.i0
      while (i + b.dir >= 0 && i + b.dir < d.length && Math.abs(d[i + b.dir]!.s - s0) < r) i += b.dir
      const j = Math.max(0, Math.min(d.length - 1, i + b.dir)), sa = Math.abs(d[i]!.s - s0), sj = Math.abs(d[j]!.s - s0), t = sj > sa ? Math.min(1, Math.max(0, (r - sa) / (sj - sa))) : 0
      return ys[i - lo]! + (ys[Math.max(lo, Math.min(lo + ys.length - 1, j)) - lo]! - ys[i - lo]!) * t
    }
    // 1. lames effilées à la place des rails ordinaires de la voie déviée, plaques de glissement
    const [a0, a1] = ap.lames!, ysL = hauteurs(D.vo, a0, a1); if (!ysL) return false
    const stL = stationsDe(D.vo, a0, a1, ysL), s0 = D.vo.d[D.i0]!.s, Lb = Math.max(1, Math.abs(D.vo.d[a0 === D.i0 ? a1 : a0]!.s - s0))
    for (const sg of [-1, 1]) M.lame!.balayerEffile(stL, RAIL, sg * ECART, hBase, (i) => { const f = Math.min(1, Math.abs(stL[i]!.s - s0) / Lb); return [0.18 + 0.82 * f, 0.5 + 0.5 * f] })
    for (let r = 1.2; r < Lb; r += 1.6) { const q = echant(D, r), yy = yAt(D, ysD, dl, r) + H_TRAVERSE, nx = -q.dz, nz = q.dx; for (const sg of [-1, 1]) M.coeur!.boite(q.x + nx * sg * ECART, yy + 0.012, q.z + nz * sg * ECART, 0.46, 0.024, 0.34, yawDe(q.dx, q.dz)) }
    // 2. cœur en V, ailes, contre-rails
    const F = echant(D, ap.rf), tS = echant(S, rho), tD = echant(D, ap.rf), yF = yAt(S, ysS, sl, rho) + H_TRAVERSE
    const N = { x: F.x + tD.dz * side * ECART, z: F.z - tD.dx * side * ECART } // nez de cœur : croisement du rail intérieur de la voie déviée et du rail voisin de la voie directe (0,72 m de l'axe de la déviée vers la directe)
    let bx = tS.dx + tD.dx, bz = tS.dz + tD.dz; const lb = Math.hypot(bx, bz) || 1; bx /= lb; bz /= lb; const mx = -bz, mz = bx
    M.coeur!.prisme([[N.x, N.z], [N.x + bx * 2.4 + mx * 0.3, N.z + bz * 2.4 + mz * 0.3], [N.x + bx * 2.4 - mx * 0.3, N.z + bz * 2.4 - mz * 0.3]], yF, yF + tete)
    for (const sg of [-1, 1]) M.coeur!.boite(N.x + bx * 0.6 + mx * sg * 0.2, yF + tete / 2, N.z + bz * 0.6 + mz * sg * 0.2, 0.08, tete, 3.2, yawDe(bx, bz))
    const nS = { x: -tS.dz, z: tS.dx }, nD = { x: -tD.dz, z: tD.dx }
    M.rail!.boite(tS.x - nS.x * side * (ECART - 0.12), yF + 0.07, tS.z - nS.z * side * (ECART - 0.12), 0.085, 0.14, 3.4, yawDe(tS.dx, tS.dz)) // contre-rail de la voie directe, face au cœur
    M.rail!.boite(F.x + nD.x * side * (ECART - 0.12), yAt(D, ysD, dl, ap.rf) + H_TRAVERSE + 0.07, F.z + nD.z * side * (ECART - 0.12), 0.085, 0.14, 3.4, yawDe(tD.dx, tD.dz)) // contre-rail de la voie déviée
    // 3. traverses longues, de la pointe jusqu'après le cœur
    const prof = (profils.get(ap.id) ?? []).slice().sort((a, b) => a.rho - b.rho)
    const dlAt = (r: number) => { if (!prof.length) return 0; if (r <= prof[0]!.rho) return prof[0]!.dl * (prof[0]!.rho > 0 ? r / prof[0]!.rho : 1); for (let i = 1; i < prof.length; i++) if (r <= prof[i]!.rho) { const a = prof[i - 1]!, b = prof[i]!; return a.dl + (b.dl - a.dl) * ((r - a.rho) / ((b.rho - a.rho) || 1)) } return prof[prof.length - 1]!.dl }
    const hautB = (x: number, z: number, y0: number) => Math.min(Math.max(y0, (groundAt(x, z) ?? -1e9) + 0.03), y0 + 0.06) // dessus du ballast de l'appareil : suit le relief, relevé de 6 cm au plus
    for (let r = 0.3; r < rho + 3.4; r += 0.6) {
      const q = echant(S, r), d = dlAt(r), nx = -q.dz, nz = q.dx, cx = q.x + nx * d / 2, cz = q.z + nz * d / 2, key = Math.round(cx * 2) + ',' + Math.round(cz * 2)
      if (vu.has(key)) continue; vu.add(key)
      const yb = yAt(S, ysS, sl, r) + H_BALLAST
      trav.push(cx, Math.max(yb, hautB(cx, cz, yb - 0.012)) + (H_TRAVERSE - H_BALLAST) - 0.1, cz, Math.atan2(-nz, nx), (2.6 + Math.abs(d)) / 2.6)
    }
    // 4. ballast continu sous l'appareil : bande centrée entre les deux voies, 1 cm sous le ballast ordinaire (qu'elle ne remplace pas)
    const stB: Station[] = []
    for (let r = 0; r <= rho + 3.6; r += 1.5) { const q = echant(S, r), d = dlAt(r); stB.push({ x: q.x - q.dz * d / 2, z: q.z + q.dx * d / 2, y: yAt(S, ysS, sl, r) + H_BALLAST - 0.012, nx: -q.dz, nz: q.dx, s: r }) }
    { // la bande suit le relief : jamais plus basse que le sol (le terrain entre deux voies d'un faisceau est souvent plus haut que le ballast)
      const m = M.ballast!, b0 = m.pos.length / 3
      stB.forEach((p, i) => {
        const su = (1.9 + Math.abs(dlAt(p.s)) / 2) / 1.9, haut: number[] = []
        BALLAST.forEach(([u, h], j) => { const x = p.x + p.nx * u * su, z = p.z + p.nz * u * su; const y = h === 0 ? hautB(x, z, p.y) : NaN; haut[j] = y; m.pos.push(x, y, z); m.uv.push((u + 3) / 3, p.s / 3.2) })
        const k = BALLAST.length, o = (b0 + i * k) * 3 + 1
        m.pos[o] = m.pos[o + 3 * 1]!; m.pos[o + 3 * 3] = m.pos[o + 3 * 2]! // bords : même hauteur que le haut voisin, abaissé de 0,4 m
        m.pos[o] = m.pos[o + 3]! - 0.4; m.pos[o + 9] = m.pos[o + 6]! - 0.4
      })
      for (let i = 0; i + 1 < stB.length; i++) for (let j = 0; j < BALLAST.length - 1; j++) { const a = b0 + i * BALLAST.length + j, b2 = a + 1, c = a + BALLAST.length, d = b2 + BALLAST.length; m.idx.push(a, c, b2, b2, c, d) }
    }
    faits.add(ap.id)
    return true
  }

  // heurtoirs : à l'extrémité d'une voie, dans l'axe de la voie
  for (const h of data.heur) {
    const vo = vos.find((q) => q.v.ns[0] === h.id || q.v.ns[q.v.ns.length - 1] === h.id); if (!vo || vo.v.tn) continue
    const sgn = vo.v.ns[0] === h.id ? -1 : 1, t = tangente(vo, h.x, h.z)
    caseDe(h.x, h.z).ponct.push((M) => {
      const g = groundAt(h.x, h.z); if (g === null) return false
      const yaw = yawDe(t.dx, t.dz)
      const cx = h.x + sgn * t.dx * 0.5, cz = h.z + sgn * t.dz * 0.5, y = g + H_BALLAST
      M.noir!.boite(cx, y + 1.0, cz, 2.6, 0.35, 0.4, yaw)
      M.rouge!.boite(cx - sgn * t.dx * 0.21, y + 1.0, cz - sgn * t.dz * 0.21, 0.6, 0.3, 0.04, yaw)
      for (const u of [-0.95, 0.95]) M.noir!.boite(cx + (-t.dz) * u, y + 0.5, cz + t.dx * u, 0.22, 1.0, 0.3, yaw)
      return true
    })
  }
  // signaux : mât à 2,7 m de l'axe de la voie (côté droit de la direction de dessin ; OSM place le point sur l'axe de la voie, sans type, sans sens ni côté : non documentés).
  // Forme d'après Street View (N1, Boulogne-sur-Mer, juin 2025) : mât en treillis acier, échelle, plate-forme à garde-corps, tête rectangulaire noire à feux superposés. Feux dessinés ÉTEINTS : l'état n'est pas connu.
  for (const s of data.sig) {
    let vo = avecNoeud(s.id)
    if (!vo) { // nœud absent de tous les tracés (1 signal sur 18) : voie la plus proche à moins de 6 m, sinon rien
      let dm = 6; for (const q of vos) for (const p of q.d) { const dd = Math.hypot(p.x - s.x, p.z - s.z); if (dd < dm) { dm = dd; vo = q } }
      if (!vo) continue
    }
    const t = tangente(vo, s.x, s.z), nx = -t.dz, nz = t.dx, px = s.x + nx * 2.7, pz = s.z + nz * 2.7, yaw = yawDe(t.dx, t.dz)
    caseDe(px, pz).ponct.push((M) => {
      const g = groundAt(px, pz); if (g === null) return false
      const H = 5.6, c = 0.24, A = M.acier!, P = (u: number, w: number, y: number) => [px + nx * u + t.dx * w, g + y, pz + nz * u + t.dz * w] as const // u : latéral, w : le long de la voie
      for (const [u, w] of [[-c, -c], [-c, c], [c, -c], [c, c]] as const) { const a1 = P(u, w, 0), a2 = P(u, w, H); A.tube(a1[0], a1[1], a1[2], a2[0], a2[1], a2[2], 0.028) }
      for (let y = 0; y < H - 0.3; y += 0.8) for (const [u0, w0, u1, w1] of [[-c, -c, c, -c], [-c, c, c, c], [-c, -c, -c, c], [c, -c, c, c]] as const) {
        const a1 = P(u0, w0, y), a2 = P(u1, w1, y + 0.8); A.tube(a1[0], a1[1], a1[2], a2[0], a2[1], a2[2], 0.012)
      }
      // échelle sur la face opposée à la voie
      for (const w of [-0.18, 0.18]) { const a1 = P(c + 0.12, w, 0.3), a2 = P(c + 0.12, w, 4.4); A.tube(a1[0], a1[1], a1[2], a2[0], a2[1], a2[2], 0.014) }
      for (let y = 0.5; y < 4.3; y += 0.32) { const a1 = P(c + 0.12, -0.18, y), a2 = P(c + 0.12, 0.18, y); A.tube(a1[0], a1[1], a1[2], a2[0], a2[1], a2[2], 0.01) }
      // plate-forme à 4,3 m et garde-corps
      const f = P(0.1, 0, 4.3); A.boite(f[0], f[1], f[2], 1.0, 0.05, 0.85, yaw)
      for (const [u0, w0, u1, w1] of [[0.6, -0.42, 0.6, 0.42], [-0.4, -0.42, 0.6, -0.42], [-0.4, 0.42, 0.6, 0.42]] as const) { const a1 = P(u0, w0, 5.3), a2 = P(u1, w1, 5.3); A.tube(a1[0], a1[1], a1[2], a2[0], a2[1], a2[2], 0.012) }
      // tête : plaque noire à liseré blanc, trois feux superposés (verres sombres, éteints), œilleton plus bas
      const h = P(-0.05, 0, H - 0.75); M.blanc!.boite(h[0], h[1], h[2], 0.62, 1.52, 0.2, yaw); M.noir!.boite(h[0], h[1], h[2], 0.56, 1.46, 0.23, yaw)
      for (const y of [H - 0.15, H - 0.55, H - 0.95, H - 1.3]) { const l = P(-0.05, 0.13, y - 0.0); M.acier!.boite(l[0], l[1], l[2], 0.3, 0.3, 0.05, yaw) }
      return true
    })
  }
  // murs de soutènement IGN (BD TOPO, 'Mur de soutènement') à moins de 20 m d'une voie : un seul à ce jour (263 m, boulevard Beaucerf, Boulogne-Ville).
  // Street View (sept. 2020) montre que ce n'est PAS un mur vertical mais un talus incliné (environ 50 degrés) revêtu de moellons gris bruts, avec végétation au sommet. La hauteur n'est pas
  // documentée (le relief IGN en donne 1 à 4 m, la photo paraît plus haute) : le revêtement est donc plaqué sur la pente réelle du terrain (8 cm au-dessus) là où elle dépasse 0,45 m/m,
  // de part et d'autre de la ligne IGN (pas de 2 m le long, 1 m en travers sur ±9 m), sans épaisseur ni hauteur inventée. &moellons=non le retire. Pas de chaperon ni de contreforts.
  try {
    const ouv = (await (await fetch('/data/boulogne/rails-ouvrages.json')).json()) as { murs: { id: string; pts: number[] }[] }
    if (new URLSearchParams(location.search).get('moellons') !== 'non') for (const mu of ouv.murs) for (let i = 0; i + 3 < mu.pts.length; i += 2) {
      const ax = mu.pts[i]!, az = mu.pts[i + 1]!, bx = mu.pts[i + 2]!, bz = mu.pts[i + 3]!, L = Math.hypot(bx - ax, bz - az); if (L < 0.1) continue
      const n = Math.max(1, Math.round(L / 2)), tx = (bx - ax) / L, tz = (bz - az) / L, nx = -tz, nz = tx, UU = 19
      caseDe((ax + bx) / 2, (az + bz) / 2).ponct.push((M) => {
        const G: (number | null)[][] = []
        for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, r: (number | null)[] = []; for (let j = 0; j < UU; j++) r.push(groundAt(x + nx * (j - 9), z + nz * (j - 9))); G.push(r) }
        if (G.some((r) => r.some((v) => v === null))) return false
        const m = M.moellons!, b0 = m.pos.length / 3
        for (let k = 0; k <= n; k++) for (let j = 0; j < UU; j++) { const x = ax + (bx - ax) * k / n + nx * (j - 9), z = az + (bz - az) * k / n + nz * (j - 9); m.pos.push(x, G[k]![j]! + 0.08, z); m.uv.push((k * 2 + (i / 2) * 2) / 2, (j - 9) * 1.2 / 2) }
        // par rangée : de la première à la dernière maille raide (pente continue, sans trous dus au relevé de 5 m)
        const raide = (k: number, j: number) => Math.abs(G[k]![j + 1]! - G[k]![j]!) >= 0.35
        const bande = (k: number) => { let d = -1, f = -1; for (let j = 0; j + 1 < UU; j++) if (raide(k, j)) { if (d < 0) d = j; f = j } return [d, f] as const }
        for (let k = 0; k < n; k++) { const [d0, f0] = bande(k), [d1, f1] = bande(k + 1); if (d0 < 0 || d1 < 0) continue
          for (let j = Math.min(d0, d1); j <= Math.max(f0, f1); j++) { const a0 = b0 + k * UU + j, a1 = a0 + 1, c0 = b0 + (k + 1) * UU + j, c1 = c0 + 1; m.idx.push(a0, c0, a1, a1, c0, c1) } }
        return true
      })
    }
  } catch { /* fichier absent : pas de murs */ }
  // passages à niveau : les nœuds voisins (un par voie) forment un seul passage. Équipements d'après OpenStreetMap : « half » = une demi-barrière par sens (côté droit),
  // « double_half » = deux par sens (de chaque côté de la route), « no » = croix de Saint-André seule ; feux rouges si « crossing:light ». Barrières dessinées relevées (au repos).
  // Largeur de chaussée (IGN) souvent valeur par défaut ; cabine, cloche et sens exact des feux non dessinés. Sans route trouvée (1 cas), rien n'est dessiné.
  {
    const grp: Ponct[][] = []
    for (const q of data.pn) { const g = grp.find((a) => a.some((b) => Math.hypot(b.x - q.x, b.z - q.z) < 14)); if (g) g.push(q); else grp.push([q]) }
    for (const g of grp) {
      const r = g.find((q) => q.rx !== undefined); if (!r) continue
      const rx = r.rx!, rz = r.rz!, hw = (r.w ?? 4) / 2, cx = g.reduce((a, q) => a + q.x, 0) / g.length, cz = g.reduce((a, q) => a + q.z, 0) / g.length
      const pr = g.map((q) => (q.x - cx) * rx + (q.z - cz) * rz), pmin = Math.min(...pr) - 3.4, pmax = Math.max(...pr) + 3.4
      const bar = g.some((q) => q.bar === 'double_half') ? 'double_half' : g.some((q) => q.bar === 'half') ? 'half' : g.some((q) => q.bar === 'no') ? 'no' : '', feu = g.some((q) => q.feu)
      caseDe(cx, cz).ponct.push((M) => {
        for (const sg of [-1, 1]) {
          const ax = cx + rx * (sg > 0 ? pmax : pmin), az = cz + rz * (sg > 0 ? pmax : pmin), Rx = sg * rz, Rz = -sg * rx // côté droit d'un véhicule qui s'approche
          for (const cote of bar === 'double_half' ? [1, -1] : [1]) {
            const px = ax + Rx * cote * (hw + 1.0), pz = az + Rz * cote * (hw + 1.0), g0 = groundAt(px, pz); if (g0 === null) return false
            const yaw = yawDe(Rz, -Rx) // axe x de la boîte selon R
            const haut = bar ? (feu ? 3.4 : 2.4) : 2.4
            M.acier!.boite(px, g0 + haut / 2, pz, 0.16, haut, 0.16, yaw) // mât
            const cy = g0 + haut - 0.5
            for (const sgn of [-1, 1]) { M.blanc!.tube(px - Rx * sgn * 0.55, cy + 0.55 * sgn, pz - Rz * sgn * 0.55, px + Rx * sgn * 0.55, cy - 0.55 * sgn, pz + Rz * sgn * 0.55, 0.09); M.rouge!.tube(px - Rx * sgn * 0.55 + rx * sg * 0.1, cy + 0.55 * sgn, pz - Rz * sgn * 0.55 + rz * sg * 0.1, px + Rx * sgn * 0.55 + rx * sg * 0.1, cy - 0.55 * sgn, pz + Rz * sgn * 0.55 + rz * sg * 0.1, 0.035) } // croix de Saint-André
            if (feu && bar) for (const o of [-0.3, 0.3]) { M.noir!.boite(px + Rx * o, cy - 0.85, pz + Rz * o, 0.42, 0.42, 0.14, yaw); M.feuRouge!.boite(px + Rx * o + rx * sg * 0.08, cy - 0.85, pz + Rz * o + rz * sg * 0.08, 0.28, 0.28, 0.06, yaw) }
            if (bar) { // demi-barrière relevée : caisson au pied du mât, lisse rouge et blanche vers l'axe de la route
              const L = hw + 0.8, y1 = g0 + 1.0, tx = px - Rx * cote * L * 0.18, tz = pz - Rz * cote * L * 0.18, ty = y1 + L * 0.98
              M.acier!.boite(px, g0 + 0.55, pz, 0.5, 1.1, 0.5, yaw)
              for (let k = 0; k < 6; k++) { const t0 = k / 6, t1 = (k + 1) / 6; (k % 2 ? M.blanc! : M.rouge!).tube(px + (tx - px) * t0, y1 + (ty - y1) * t0, pz + (tz - pz) * t0, px + (tx - px) * t1, y1 + (ty - y1) * t1, pz + (tz - pz) * t1, 0.06) }
            }
          }
        }
        return true
      })
    }
  }
  // portails de tunnel : à chaque extrémité d'un tunnel reliée à une voie à l'air libre
  for (const vo of vos) {
    if (!vo.v.tn) continue
    for (const fin of [0, 1]) {
      const noeud = fin ? vo.v.ns[vo.v.ns.length - 1]! : vo.v.ns[0]!
      if (vos.some((q) => q !== vo && q.v.tn && (q.v.ns[0] === noeud || q.v.ns[q.v.ns.length - 1] === noeud))) continue
      const p = vo.d[fin ? vo.d.length - 1 : 0]!, q = vo.d[fin ? vo.d.length - 2 : 1]!, l = Math.hypot(q.x - p.x, q.z - p.z) || 1
      const ix = (q.x - p.x) / l, iz = (q.z - p.z) / l, yaw = yawDe(ix, iz) // (ix, iz) : vers l'intérieur du tunnel
      caseDe(p.x, p.z).ponct.push((M) => {
        const g = groundAt(p.x, p.z); if (g === null) return false
        const nx = -iz, nz = ix, cx = p.x + ix * 0.8, cz = p.z + iz * 0.8, y = g + H_BALLAST
        for (const u of [-3.3, 3.3]) M.pierre!.boite(cx + nx * u, y + 3.0, cz + nz * u, 1.4, 6.0, 1.7, yaw)
        M.pierre!.boite(cx, y + 6.4, cz, 8.0, 1.6, 1.7, yaw)
        M.noir!.boite(p.x + ix * 1.5, y + 2.7, p.z + iz * 1.5, 5.4, 5.4, 0.2, yaw)
        return true
      })
    }
  }
  // quais : dalle surélevée de 0,72 m au-dessus du sol (hauteur de quai habituelle : environ 0,55 m au-dessus du rail), murs jusque sous le sol
  for (const qu of data.quais) {
    if (!qu.ferme || qu.pts.length < 8) continue
    const ring: [number, number][] = []; for (let i = 0; i + 1 < qu.pts.length - 2; i += 2) ring.push([qu.pts[i]!, qu.pts[i + 1]!])
    caseDe(ring[0]![0], ring[0]![1]).ponct.push((M) => {
      const gs: number[] = []; for (const [x, z] of ring) { const g = groundAt(x, z); if (g === null) return false; gs.push(g) }
      const haut = gs.reduce((a, b) => a + b, 0) / gs.length + 0.72, bas = Math.min(...gs) - 0.5
      const tri = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])
      const b0 = M.beton!.pos.length / 3
      for (const [x, z] of ring) M.beton!.pos.push(x, haut, z)
      for (const [a, b, c] of tri) M.beton!.idx.push(b0 + a!, b0 + b!, b0 + c!)
      const b1 = M.beton!.pos.length / 3
      for (const [x, z] of ring) M.beton!.pos.push(x, haut, z, x, bas, z)
      for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length, a = b1 + 2 * i, b = b1 + 2 * j; M.beton!.idx.push(a, a + 1, b, b, a + 1, b + 1) }
      // bande de sécurité blanche (bord de quai côté voie : arête à moins de 3,5 m d'une voie), 0,9 m en retrait du bord
      for (let i = 0; i < ring.length; i++) {
        const [x0, z0] = ring[i]!, [x1, z1] = ring[(i + 1) % ring.length]!, L = Math.hypot(x1 - x0, z1 - z0); if (L < 3) continue
        const mx = (x0 + x1) / 2, mz = (z0 + z1) / 2; let d = 1e9
        for (const vo of vos) { if (vo.v.tn || vo.v.t !== 'main') continue; for (const p of vo.d) { const q = Math.hypot(p.x - mx, p.z - mz); if (q < d) d = q } }
        if (d > L / 2 + 3.5) continue // quelle que soit la forme du quai : arête dont le milieu est loin de toute voie principale
        const tx = (x1 - x0) / L, tz = (z1 - z0) / L, cx = ring.reduce((a, q) => a + q[0], 0) / ring.length, cz = ring.reduce((a, q) => a + q[1], 0) / ring.length
        const sg = ((cx - mx) * -tz + (cz - mz) * tx) >= 0 ? 1 : -1 // vers l'intérieur du quai
        M.blanc!.boite(mx - tz * sg * 0.9, haut + 0.006, mz + tx * sg * 0.9, 0.12, 0.012, L - 0.6, Math.atan2(-tz, tx) + 0) // axe z local le long de l'arête
      }
      return true
    })
  }

  // mobilier de quai : seulement ce que les étiquettes OSM du quai annoncent (bench, lit ; tools/boulogne/rails-quais-mobilier.py). Un quai sans étiquette n'a rien (inconnu, pas vide).
  // Banc tous les 24 m au milieu du quai, lampadaire tous les 18 m ; formes génériques (banc en bois sur piètement acier, mât de 4,5 m à crosse). Escaliers : aucune donnée, rien dessiné.
  try {
    const mob = (await (await fetch('/data/boulogne/rails-quais-mobilier.json')).json()) as { id: number; bench?: boolean; lit?: boolean }[]
    for (const m of mob) {
      const qu = data.quais.find((q) => q.id === m.id); if (!qu || !qu.ferme || qu.pts.length < 8) continue
      const ring: [number, number][] = []; for (let i = 0; i + 1 < qu.pts.length - 2; i += 2) ring.push([qu.pts[i]!, qu.pts[i + 1]!])
      const cx = ring.reduce((a, q) => a + q[0], 0) / ring.length, cz = ring.reduce((a, q) => a + q[1], 0) / ring.length
      let sxx = 0, sxz = 0, szz = 0; for (const [x, z] of ring) { sxx += (x - cx) ** 2; sxz += (x - cx) * (z - cz); szz += (z - cz) ** 2 }
      const ang = 0.5 * Math.atan2(2 * sxz, sxx - szz), tx = Math.cos(ang), tz = Math.sin(ang), nx = -tz, nz = tx
      const ss = ring.map(([x, z]) => (x - cx) * tx + (z - cz) * tz), us = ring.map(([x, z]) => (x - cx) * nx + (z - cz) * nz)
      const dedans = (x: number, z: number) => { let c = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const [xi, zi] = ring[i]!, [xj, zj] = ring[j]!; if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) c = !c } return c }
      const smin = Math.min(...ss), smax = Math.max(...ss), uc = (Math.min(...us) + Math.max(...us)) / 2, yaw = yawDe(tx, tz)
      caseDe(ring[0]![0], ring[0]![1]).ponct.push((M) => {
        const gs: number[] = []; for (const [x, z] of ring) { const g = groundAt(x, z); if (g === null) return false; gs.push(g) }
        const haut = gs.reduce((a, b) => a + b, 0) / gs.length + 0.72
        const P = (s: number, u: number) => [cx + tx * s + nx * u, cz + tz * s + nz * u] as const
        if (m.bench) for (let s = smin + 12; s < smax - 6; s += 24) {
          const [x, z] = P(s, uc - 0.5); if (!dedans(x, z)) continue
          const [bx, bz] = P(s, uc - 0.72); M.bois!.boite(x, haut + 0.45, z, 0.5, 0.06, 1.7, yaw); M.bois!.boite(bx, haut + 0.7, bz, 0.06, 0.4, 1.7, yaw)
          for (const d of [-0.7, 0.7]) { const [lx, lz] = P(s + d, uc - 0.5); M.acier!.boite(lx, haut + 0.22, lz, 0.4, 0.44, 0.06, yaw) }
        }
        if (m.lit) for (let s = smin + 6; s < smax - 3; s += 18) {
          const [x, z] = P(s, uc + 0.8); if (!dedans(x, z)) continue
          const [bx, bz] = P(s, uc + 0.5), [fx, fz] = P(s, uc + 0.15)
          M.acier!.boite(x, haut + 2.25, z, 0.12, 4.5, 0.12, yaw); M.acier!.boite(bx, haut + 4.5, bz, 0.9, 0.08, 0.2, yaw)
          M.blanc!.boite(fx, haut + 4.44, fz, 0.3, 0.05, 0.5, yaw)
        }
        return true
      })
    }
  } catch { /* fichier absent : pas de mobilier */ }

  // auvents de quai : bâtiments IGN « Indifférencié » / « Annexe » posés sur un quai (tools/boulogne/rails-auvents.py). Le jeu les dessinait en blocs pleins de 10 m ; ici : toit mince sur poteaux,
  // rangées de poteaux tous les 12 m. Hauteur d'après Street View non mesurée : 5,6 m au-dessus du quai pour les grands auvents, 2,6 m pour les petits abris (valeurs supposées). &rails=non = blocs d'origine.
  try {
    const auv = (await (await fetch('/data/boulogne/rails-auvents.json')).json()) as { tile: string; n: number; h: number; ring: number[] }[]
    for (const a of auv) {
      const ring: [number, number][] = []; for (let i = 0; i + 1 < a.ring.length; i += 2) ring.push([a.ring[i]!, a.ring[i + 1]!])
      if (ring.length < 4) continue
      const grand = a.h >= 8, dh = grand ? 5.6 : 2.6
      caseDe(ring[0]![0], ring[0]![1]).ponct.push((M) => {
        const gs: number[] = []; for (const [x, z] of ring) { const g = groundAt(x, z); if (g === null) return false; gs.push(g) }
        const toit = Math.max(...gs) + 0.72 + dh
        const tri = THREE.ShapeUtils.triangulateShape(ring.map(([x, z]) => new THREE.Vector2(x, z)), [])
        for (const [y, m] of [[toit + 0.3, M.acier!], [toit, M.acier!]] as const) { const b0 = m.pos.length / 3; for (const [x, z] of ring) m.pos.push(x, y, z); for (const [i, j, k] of tri) m.idx.push(b0 + i!, b0 + j!, b0 + k!) }
        const b1 = M.acier!.pos.length / 3
        for (const [x, z] of ring) M.acier!.pos.push(x, toit, z, x, toit + 0.3, z)
        for (let i = 0; i < ring.length; i++) { const j = (i + 1) % ring.length, p = b1 + 2 * i, q = b1 + 2 * j; M.acier!.idx.push(p, p + 1, q, q, p + 1, q + 1) }
        // poteaux : repère du quadrilatère (les auvents IGN sont des rectangles) ; deux rangées à 25 % et 75 % de la petite dimension
        const [p0, p1, , p3] = ring as [[number, number], [number, number], [number, number], [number, number]], eu = [p1[0] - p0[0], p1[1] - p0[1]], ev = [p3[0] - p0[0], p3[1] - p0[1]], lu = Math.hypot(eu[0]!, eu[1]!), lv = Math.hypot(ev[0]!, ev[1]!)
        const [lg, pt, vg, vp] = lu >= lv ? [lu, lv, eu, ev] : [lv, lu, ev, eu], yaw = Math.atan2(-vg[1]! / lg, vg[0]! / lg)
        const nb = Math.max(2, Math.round(lg / 12))
        for (let i = 0; i <= nb; i++) for (const f of (pt > 6 ? [0.25, 0.75] : [0.1, 0.9])) {
          const x = p0[0] + vg[0]! * i / nb + vp[0]! * f, z = p0[1] + vg[1]! * i / nb + vp[1]! * f, g = groundAt(x, z); if (g === null) continue
          M.acier!.boite(x, (g + 0.72 + toit) / 2, z, 0.28, toit - g - 0.72, 0.28, yaw)
        }
        return true
      })
    }
  } catch { /* fichier absent : pas d'auvents */ }

  // ponts routiers au-dessus des voies : routes OSM en pont (level > 0) à moins de 25 m d'une voie (tools/boulogne/rails-ponts-routiers.py). Le jeu les trace comme une surface plate ;
  // ici (reprise 4) : les tronçons contigus forment un seul ouvrage, rééchantillonné tous les 2 m. Tablier = dalle balayée en continu (fascia de 40 cm, sous-face inclinée, épaisseur
  // centrale = portée / 22 entre 0,55 et 1,6 m : HYPOTHÈSE, aucune épaisseur documentée), béton (ou maçonnerie pour le pont de la rue Dutertre : « arche unique en pierre de taille, culées
  // en moellons à chaîne d'angle », Inventaire Hauts-de-France IA62000557 ; forme de l'arche non documentée, donc sous-face plate). Seulement là où la route est à plus de 1,2 m du sol.
  // Culées : mur vertical en travers, posé là où le sol sous le tablier atteint son point bas (pied de la pente de la tranchée), de la sous-face du tablier à 40 cm sous le sol, découpé en
  // tranches de 1 m qui suivent le relief. Parapets : suivent la pente, prolongés de 4 m au-delà du tablier. Pas de piles, pas de murs en retour (non documentés).
  try {
    type Pont = { w: number; kind: string; style?: string; franchit?: string; pts: number[] }
    const ponts = (await (await fetch('/data/boulogne/rails-ponts-routiers.json')).json()) as Pont[]
    const chaines: { style: string; w: number; p: number[][] }[] = []
    for (const r of ponts) {
      if (r.kind === 'Sentier' || r.franchit === 'ruisseau') continue // passerelle piétonne (Pont-de-Briques) et route sur ruisseau (Condette) : pas des ponts de voie ferrée
      const p: number[][] = []; for (let i = 0; i + 2 < r.pts.length; i += 3) p.push([r.pts[i]!, r.pts[i + 1]!, r.pts[i + 2]!])
      const st0 = r.style ?? 'metal', fin = (c: { p: number[][] }) => c.p[c.p.length - 1]!
      const apres = chaines.find((c) => c.style === st0 && c.w === r.w && Math.hypot(fin(c)[0]! - p[0]![0]!, fin(c)[2]! - p[0]![2]!) < 1)
      const avant = chaines.find((c) => c.style === st0 && c.w === r.w && Math.hypot(c.p[0]![0]! - p[p.length - 1]![0]!, c.p[0]![2]! - p[p.length - 1]![2]!) < 1)
      if (apres) apres.p.push(...p.slice(1)); else if (avant) avant.p.unshift(...p.slice(0, -1)); else chaines.push({ style: st0, w: r.w, p })
    }
    const PASP = 2
    for (const ch of chaines) {
      // rééchantillonnage à pas constant le long de la polyligne (y interpolé)
      const cum = [0]; for (let i = 1; i < ch.p.length; i++) cum.push(cum[i - 1]! + Math.hypot(ch.p[i]![0]! - ch.p[i - 1]![0]!, ch.p[i]![2]! - ch.p[i - 1]![2]!))
      const Ltot = cum[cum.length - 1]!; if (Ltot < 3) continue
      const n = Math.max(2, Math.ceil(Ltot / PASP) + 1), sm: Station[] = []
      for (let k = 0; k < n; k++) {
        const d = (Ltot * k) / (n - 1); let j = 1; while (j < cum.length - 1 && cum[j]! < d) j++
        const f = (d - cum[j - 1]!) / ((cum[j]! - cum[j - 1]!) || 1), A = ch.p[j - 1]!, B = ch.p[j]!
        sm.push({ x: A[0]! + (B[0]! - A[0]!) * f, y: A[1]! + (B[1]! - A[1]!) * f, z: A[2]! + (B[2]! - A[2]!) * f, nx: 0, nz: 0, s: d })
      }
      sm.forEach((q, i) => { const a = sm[Math.max(0, i - 1)]!, b = sm[Math.min(n - 1, i + 1)]!, l = Math.hypot(b.x - a.x, b.z - a.z) || 1; q.nx = -(b.z - a.z) / l; q.nz = (b.x - a.x) / l })
      const mid = sm[n >> 1]!, hw = ch.w / 2 + 0.6, pierre = ch.style === 'pierre'
      caseDe(mid.x, mid.z).ponct.push((M) => {
        const gs = sm.map((q) => groundAt(q.x, q.z)); if (gs.some((g) => g === null)) return false
        const sp = sm.map((q, i) => q.y - gs[i]! >= 1.2), runs: [number, number][] = []
        for (let i = 0; i < n;) { if (!sp[i]) { i++; continue } let j = i; while (j + 1 < n && sp[j + 1]) j++; if (j > i) runs.push([i, j]); i = j + 1 }
        if (!runs.length) return true
        const proche = sm.map(() => false); for (const [a, b] of runs) for (let i = Math.max(0, a - 2); i <= Math.min(n - 1, b + 2); i++) proche[i] = true
        const mT = pierre ? M.culee! : M.tablier!, mP = pierre ? M.culee! : M.beton!
        for (const [a, b] of runs) {
          const st = sm.slice(a, b + 1).map((q) => ({ ...q, y: q.y - 0.02 })), Ls = (b - a) * PASP
          const t = Math.max(0.55, Math.min(1.6, Ls / 22)), te = 0.4
          // tablier : dessus plat, fascia, débord de 45 cm, sous-face inclinée vers l'épaisseur centrale
          mT.balayerDur(st, [[-hw, 0], [hw, 0], [hw, -te], [hw - 0.45, -te - 0.1], [hw - 1.3, -t], [-hw + 1.3, -t], [-hw + 0.45, -te - 0.1], [-hw, -te]])
          // culées : une à chaque bout, au pied de la pente (premier point de l'axe à moins de 75 cm du point bas de la moitié du tablier)
          for (const fin of [0, 1]) {
            const sens = fin === 0 ? 1 : -1, i0 = fin === 0 ? a : b, base = sm[i0]!, nxt = sm[i0 + sens]!, tl = Math.hypot(nxt.x - base.x, nxt.z - base.z) || 1, tx = (nxt.x - base.x) / tl, tz = (nxt.z - base.z) / tl
            let gmin = 1e9; for (let d = 0; d <= Ls * 0.4; d += 1) gmin = Math.min(gmin, groundAt(base.x + tx * d, base.z + tz * d) ?? 1e9)
            let dw = Ls * 0.4; for (let d = 0; d <= Ls * 0.4; d += 1) if ((groundAt(base.x + tx * d, base.z + tz * d) ?? 1e9) <= gmin + 0.75) { dw = d; break }
            const wx = base.x + tx * dw, wz = base.z + tz * dw, yTop = base.y - 0.02 - 0.45, ns = Math.max(2, Math.round((2 * hw) / 1.0)), sw = (2 * hw) / ns
            for (let k = 0; k < ns; k++) {
              const u0 = -hw + k * sw, u1 = u0 + sw, uc = (u0 + u1) / 2, g = groundAt(wx + base.nx * uc, wz + base.nz * uc); if (g === null) continue
              const yb = g - 0.4; if (yTop - yb < 0.25) continue
              mT.face([wx + base.nx * u0, yb, wz + base.nz * u0], [wx + base.nx * u1, yb, wz + base.nz * u1], [wx + base.nx * u1, yTop, wz + base.nz * u1], [wx + base.nx * u0, yTop, wz + base.nz * u0], sw, yTop - yb)
              // flancs aux deux extrémités du mur et épaisseur de 1 m côté talus (le mur n'est plus une simple carte)
              if (k === 0 || k === ns - 1) { const u = k === 0 ? u0 : u1, bx = wx - tx * 1.0, bz = wz - tz * 1.0; mT.face([wx + base.nx * u, yb, wz + base.nz * u], [bx + base.nx * u, yb, bz + base.nz * u], [bx + base.nx * u, yTop, bz + base.nz * u], [wx + base.nx * u, yTop, wz + base.nz * u], 1.0, yTop - yb) }
            }
          }
        }
        // parapets et garde-corps : sur le tablier et 4 m au-delà, suivant la pente
        const idx: number[] = []; sm.forEach((_q, i) => { if (proche[i]) idx.push(i) })
        const groupes: number[][] = []; for (const i of idx) { const g = groupes[groupes.length - 1]; if (g && g[g.length - 1] === i - 1) g.push(i); else groupes.push([i]) }
        for (const gr of groupes) {
          if (gr.length < 2) continue
          const stp = gr.map((i) => sm[i]!)
          for (const sg of [-1, 1]) {
            const off = ch.w / 2 + 0.3
            if (ch.style === 'pierre') { mP.balayerDur(stp, [[-0.2, 0], [0.2, 0], [0.2, 1.0], [0.27, 1.0], [0.27, 1.1], [-0.27, 1.1], [-0.27, 1.0], [-0.2, 1.0]], sg * off) } // mur à chaperon saillant (rue Dutertre, Street View)
            else if (ch.style === 'beton') M.beton!.balayerDur(stp, [[-0.15, 0], [0.15, 0], [0.15, 0.9], [-0.15, 0.9]], sg * off) // parapet béton bas (rue Edmond Madare)
            else if (ch.style === 'blanc') { // balustrade de Terlincthun : soubassement, main courante, balustres
              M.blanc!.balayerDur(stp, [[-0.15, 0], [0.15, 0], [0.15, 0.35], [-0.15, 0.35]], sg * off); M.blanc!.balayerDur(stp, [[-0.15, 0.88], [0.15, 0.88], [0.15, 1.02], [-0.15, 1.02]], sg * off)
              for (let q = 0; q + 1 < stp.length; q++) for (const f of [0.25, 0.75]) { const A = stp[q]!, B = stp[q + 1]!, cx = A.x + (B.x - A.x) * f + A.nx * sg * off, cz = A.z + (B.z - A.z) * f + A.nz * sg * off, cy = A.y + (B.y - A.y) * f; M.blanc!.boite(cx, cy + 0.62, cz, 0.2, 0.55, 0.14, yawDe(B.x - A.x, B.z - A.z)) }
            } else { // garde-corps métallique : main courante et lisse basse suivant la pente, poteau à chaque point
              for (let q = 0; q + 1 < stp.length; q++) {
                const A = stp[q]!, B = stp[q + 1]!, ax = A.x + A.nx * sg * off, az = A.z + A.nz * sg * off, bx = B.x + B.nx * sg * off, bz = B.z + B.nz * sg * off
                M.lame!.tube(ax, A.y + 1.05, az, bx, B.y + 1.05, bz, 0.04); M.lame!.tube(ax, A.y + 0.55, az, bx, B.y + 0.55, bz, 0.025); M.lame!.tube(ax, A.y, az, ax, A.y + 1.1, az, 0.035)
              }
            }
          }
        }
        return true
      })
    }
  } catch { /* fichier absent : pas de ponts routiers */ }

  // ===== CATÉNAIRES (voies électrifiées 25 kV, champ « electrified » d'OpenStreetMap) =====
  // Poteaux tous les 60 m sur le côté de la voie, hors de toutes les voies voisines (2,1 m au moins de l'axe de n'importe quelle voie) ; une voie sans place pour son propre poteau
  // s'appuie sur le poteau voisin le plus proche (jusqu'à 14 m : console longue). Fil de contact à 5,3 m au-dessus du rail, porteur au-dessus avec pendules, zigzag de 20 cm.
  // Le type réel des poteaux et des portiques, et leur côté, ne sont pas documentés : forme générique en acier galvanisé. &caten=non les retire.
  const CAT = new URLSearchParams(location.search).get('caten') !== 'non'
  const H_FIL = 5.5 // fil de contact au-dessus du dessus de ballast (le rail dépasse de 0,21 m)
  const PORTEE = 60
  const kc = (x: number, z: number) => `${Math.floor(x / 8)},${Math.floor(z / 8)}`
  const gv = new Map<string, number[]>()
  for (const vo of vos) { if (vo.v.tn) continue; for (const p of vo.d) { const k = kc(p.x, p.z); let a = gv.get(k); if (!a) { a = []; gv.set(k, a) } a.push(p.x, p.z) } }
  const distVoie = (x: number, z: number) => { let m = 1e9; const cx = Math.floor(x / 8), cz = Math.floor(z / 8); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const a = gv.get(`${cx + i},${cz + j}`); if (a) for (let k = 0; k < a.length; k += 2) { const e = Math.hypot(a[k]! - x, a[k + 1]! - z); if (e < m) m = e } } return m }
  type Poteau = { x: number; z: number; yaw: number; i: number; vo: Vo; rec?: boolean }
  const poteaux: Poteau[] = [], gp = new Map<string, Poteau[]>()
  const appui = new Map<Vo, Map<number, Poteau | null>>()
  const poteauProche = (x: number, z: number, r: number) => { let m: Poteau | null = null, d = r; const cx = Math.floor(x / 8), cz = Math.floor(z / 8); for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) for (const q of gp.get(`${cx + i},${cz + j}`) ?? []) { const e = Math.hypot(q.x - x, q.z - z); if (e < d) { d = e; m = q } } return m }
  let sansAppui = 0
  if (CAT) for (const vo of vos) {
    if (!vo.v.e || vo.v.tn) continue
    const ap = new Map<number, Poteau | null>(); appui.set(vo, ap)
    for (let i = 1; i < vo.d.length; i++) {
      if (Math.floor(vo.d[i]!.s / PORTEE) === Math.floor(vo.d[i - 1]!.s / PORTEE)) continue
      const p = vo.d[i]!, q0 = vo.d[i - 1]!, q1 = vo.d[Math.min(vo.d.length - 1, i + 1)]!, l = Math.hypot(q1.x - q0.x, q1.z - q0.z) || 1, tx = (q1.x - q0.x) / l, tz = (q1.z - q0.z) / l
      let pt = poteauProche(p.x, p.z, 6)
      if (!pt) for (const off of [3.2, -3.2, 3.8, -3.8, 4.6, -4.6]) {
        const x = p.x - tz * off, z = p.z + tx * off
        if (distVoie(x, z) < 2.1 || poteauProche(x, z, 2.5)) continue
        pt = { x, z, yaw: yawDe(tx, tz), i, vo }; poteaux.push(pt); const k = kc(x, z); let a = gp.get(k); if (!a) { a = []; gp.set(k, a) } a.push(pt); break
      }
      if (!pt) pt = poteauProche(p.x, p.z, 14)
      // dernier recours : décalage latéral jusqu'à 8 m et glissement de 3 à 9 m le long de la voie (toujours hors de toute voie, à 2,1 m au moins)
      if (!pt) for (const al of [0, 3, -3, 6, -6, 9, -9]) { for (const off of [3.2, -3.2, 4.6, -4.6, 6, -6, 8, -8]) {
        const x = p.x + tx * al - tz * off, z = p.z + tz * al + tx * off
        if (distVoie(x, z) < 2.1 || poteauProche(x, z, 2.5)) continue
        pt = { x, z, yaw: yawDe(tx, tz), i, vo, rec: true }; poteaux.push(pt); const k = kc(x, z); let a = gp.get(k); if (!a) { a = []; gp.set(k, a) } a.push(pt); break
      } if (pt) break }
      if (!pt) sansAppui++
      ap.set(i, pt)
    }
  }

  // talus de tranchée : le terrain est habillé par la photo aérienne, où les pentes raides sont des ombres et des arbres étirés. Là où le sol monte de 1,8 m ou plus au-dessus de la voie
  // à moins de 15,5 m, une bande d'herbe suit le sol (8 cm au-dessus) du ballast jusqu'au sommet de la pente. Couleur et texture génériques ; pas de revêtement en pierre. &talus=non la retire.
  const TALUS = new URLSearchParams(location.search).get('talus') !== 'non', U_T = [2.8, 4, 5.4, 7, 8.8, 10.8, 13, 15.5]
  const talus = (st: Station[], m: Maillage) => {
    for (const sgn of [-1, 1]) {
      const bases: number[] = [], nb: number[] = []
      for (const p of st) {
        const gs = U_T.map((u) => groundAt(p.x + p.nx * sgn * u, p.z + p.nz * sgn * u))
        if (gs.some((g) => g === null)) { bases.push(-1); nb.push(0); continue }
        const dev = gs.map((g) => g! - p.y), mx = Math.max(...dev)
        // pente trop raide entre deux points (> 1,3 m de dénivelé par mètre) = mur de culée ou de soutènement, pas un talus : on ne dessine rien (évite les pics verts)
        if (mx < 1.8 || gs.some((g, j) => Math.abs(g! - (j ? gs[j - 1]! : p.y)) / (U_T[j]! - (j ? U_T[j - 1]! : 0)) > 1.3)) { bases.push(-1); nb.push(0); continue }
        const top = dev.findIndex((d) => d >= mx * 0.85), b0 = m.pos.length / 3
        for (let j = 0; j <= top; j++) { const u = U_T[j]! * sgn; m.pos.push(p.x + p.nx * u, gs[j]! + 0.08, p.z + p.nz * u); m.uv.push(j * 0.35, p.s / 6) }
        bases.push(b0); nb.push(top + 1)
      }
      for (let i = 0; i + 1 < st.length; i++) {
        if (bases[i]! < 0 || bases[i + 1]! < 0) continue
        const n = Math.min(nb[i]!, nb[i + 1]!)
        for (let j = 0; j + 1 < n; j++) { const a = bases[i]! + j, b = a + 1, c = bases[i + 1]! + j, d = c + 1; m.idx.push(a, c, b, b, c, d) }
      }
    }
  }

  const batirCase = (c: Case): boolean => {
    const M: Tampons = {}; for (const k of Object.keys(mats)) M[k] = new Maillage()
    const trav: number[] = [], audit: number[] = []
    for (const sg of c.segs) {
      const ys = hauteurs(sg.vo, sg.a, sg.e); if (!ys) return false
      const st: Station[] = []
      for (let i = sg.a; i <= sg.e; i++) {
        const p = sg.vo.d[i]!, q0 = sg.vo.d[Math.max(0, i - 1)]!, q1 = sg.vo.d[Math.min(sg.vo.d.length - 1, i + 1)]!
        const dx = q1.x - q0.x, dz = q1.z - q0.z, l = Math.hypot(dx, dz) || 1
        const f = Math.max(0, Math.min(1, (R_PN - sg.vo.dpn[i]!) / 1.4)) // 1 au cœur d'un passage à niveau : voie enfoncée pour affleurer la chaussée
        st.push({ x: p.x, z: p.z, y: ys[i - sg.a]! - 0.17 * f + H_BALLAST, nx: -dz / l, nz: dx / l, s: p.s })
      }
      M.ballast!.balayer(st, BALLAST, false, 0, 0, 3.2)
      if (TALUS && !sg.vo.v.b && !sg.vo.v.tn) talus(st, M.talus!)
      const zl = zoneLames.get(sg.vo.v.id) ?? [], zt = zoneTrav.get(sg.vo.v.id) ?? []
      const sansRails = (i: number) => zl.some(([lo, hi]) => sg.a + i >= lo && sg.a + i + 1 <= hi) // segment i→i+1 couvert par des lames d'aiguille
      let deb = 0
      for (let i = 0; i < st.length; i++) if (i === st.length - 1 || sansRails(i)) { if (i > deb) for (const sgn of [-1, 1]) M.rail!.balayer(st.slice(deb, i + 1), RAIL, true, sgn * ECART, H_TRAVERSE - H_BALLAST); deb = i + 1 }
      for (let i = 0; i < st.length; i += 4) audit.push(sg.vo.v.id, st[i]!.x, st[i]!.y, st[i]!.z, st[i]!.nx, st[i]!.nz, sg.vo.v.b)
      for (let i = 0; i + 1 < st.length; i++) { // traverses tous les 0,6 m, sauf dans les passages à niveau
        if (zt.some(([lo, hi]) => sg.a + i >= lo && sg.a + i + 1 <= hi)) continue // traverses remplacées par celles d'un appareil de voie
        const A = st[i]!, B = st[i + 1]!, L = Math.hypot(B.x - A.x, B.z - A.z), k = Math.max(1, Math.round(L / 0.6))
        for (let j = 0; j < k; j++) {
          const t = j / k, x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, y = A.y + (B.y - A.y) * t
          let nx = A.nx + (B.nx - A.nx) * t, nz = A.nz + (B.nz - A.nz) * t; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl
          let proche = 99; for (const q of data.pn) { const e = Math.hypot(x - q.x, z - q.z); if (e < proche) proche = e }
          if (proche < R_PN - 0.4) continue
          trav.push(x, y + H_TRAVERSE - H_BALLAST - 0.1, z, Math.atan2(-nz, nx), 1)
        }
      }
      if (CAT && sg.vo.v.e) { // caténaire : fil de contact, porteur, pendules, puis consoles et poteaux de la case
        const vo = sg.vo, ap = appui.get(vo)
        const zz = (u: number) => { const f = (u / (2 * PORTEE) - Math.floor(u / (2 * PORTEE))) * 2; return 0.2 * (f < 1 ? 2 * f - 1 : 3 - 2 * f) } // zigzag
        const W = (i: number) => { const q = st[i]!, d = zz(q.s); return { x: q.x + q.nx * d, z: q.z + q.nz * d, y: q.y + H_FIL, dm: 0.3 + 0.95 * Math.cos(Math.PI * q.s / PORTEE) ** 2 } }
        const pts: number[] = [0]; for (let i = 1; i < st.length - 1; i++) if ((sg.a + i) % 2 === 0) pts.push(i); pts.push(st.length - 1)
        for (let k = 0; k + 1 < pts.length; k++) {
          const A = W(pts[k]!), B = W(pts[k + 1]!)
          M.acier!.tube(A.x, A.y, A.z, B.x, B.y, B.z, 0.025); M.acier!.tube(A.x, A.y + A.dm, A.z, B.x, B.y + B.dm, B.z, 0.03)
          if ((sg.a + pts[k]!) % 4 === 0) M.acier!.tube(A.x, A.y, A.z, A.x, A.y + A.dm, A.z, 0.012)
        }
        for (let i = 1; i < st.length; i++) {
          const pt = ap?.get(sg.a + i); if (!pt) continue
          const Wp = W(i), ym = Wp.y + Wp.dm
          M.coeur!.tube(pt.x, ym + 0.12, pt.z, Wp.x, ym + 0.12, Wp.z, 0.06); M.coeur!.tube(pt.x, ym + 1.1, pt.z, Wp.x, ym + 0.12, Wp.z, 0.04) // console et tirant
          if (pt.vo === vo && pt.i === sg.a + i) { // le poteau est construit avec la voie qui l'a créé
            const y0 = st[i]!.y - 0.6, top = ym + 1.3, cy = (y0 + top) / 2, tx = -Math.sin(pt.yaw), tz = -Math.cos(pt.yaw)
            for (const o of [-0.11, 0.11]) M.coeur!.boite(pt.x + tx * o, cy, pt.z + tz * o, 0.28, top - y0, 0.04, pt.yaw)
            M.coeur!.boite(pt.x, cy, pt.z, 0.04, top - y0, 0.26, pt.yaw)
            M.beton!.boite(pt.x, st[i]!.y - 0.15, pt.z, 0.8, 0.9, 0.8, pt.yaw)
          }
        }
      }
      if (sg.vo.v.b) { // pont : longerons, tablier, piles
        for (const sgn of [-1, 1]) { M.acier!.balayer(st, [[0, -1.3], [0, 0.55]], false, sgn * 2.15, 0); M.acier!.balayer(st, [[0.12, 0.55], [0.12, -1.3]], false, sgn * 2.15, 0) }
        M.acier!.balayer(st, [[-2.15, -1.3], [2.15, -1.3]], false, 0, 0)
        M.beton!.balayer(st, [[-2.15, -0.5], [2.15, -0.5]], false, 0, 0)
        for (let i = 0; i < st.length; i += Math.round(12 / PAS)) {
          const p = st[i]!, g = groundAt(p.x, p.z); if (g === null) continue
          const h = p.y - 1.3 - g; if (h > 2) M.pierre!.boite(p.x, g + h / 2 - 0.2, p.z, 1.2, h + 0.4, 3.4, Math.atan2(-p.nz, p.nx) + Math.PI / 2)
        }
      }
    }
    const vu = new Set<string>()
    for (const ap of c.app) if (!batirAppareil(ap, M, trav, vu)) return false
    for (const f of c.ponct) if (!f(M)) return false
    for (const [cle, m] of Object.entries(M)) {
      if (m.vide) continue
      const mesh = new THREE.Mesh(m.geometrie(cle === 'ballast' || cle === 'talus' || cle === 'tablier' || cle === 'culee' || cle === 'moellons'), mats[cle]); mesh.receiveShadow = true; mesh.userData.rail = true; mesh.userData.detail = DETAIL.has(cle); mesh.visible = false
      scene.add(mesh); c.meshes.push(mesh)
    }
    if (trav.length) {
      const im = new THREE.InstancedMesh(traverseGeo, traverseMat, trav.length / 5), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3()
      for (let i = 0; i < trav.length; i += 5) { q.setFromAxisAngle(up, trav[i + 3]!); m4.compose(pos.set(trav[i]!, trav[i + 1]!, trav[i + 2]!), q, sc.set(trav[i + 4]!, 1, 1)); im.setMatrixAt(i / 5, m4) }
      im.instanceMatrix.needsUpdate = true; im.receiveShadow = true; im.userData.rail = true; im.computeBoundingSphere(); im.visible = false
      scene.add(im); c.traverses = im
    }
    c.audit = audit
    return true
  }

  // affichage selon la distance à la caméra
  const regler = () => {
    const cam = (window as unknown as { __pos?: () => number[] }).__pos?.(); if (!cam) return
    for (const c of cases.values()) {
      if (!c.fait) continue
      const d = Math.hypot(c.centre[0] - cam[0]!, c.centre[1] - cam[2]!)
      for (const m of c.meshes) m.visible = d < (m.userData.detail ? R_DETAIL + CASE * 0.7 : R_RAILS)
      if (c.traverses) c.traverses.visible = d < R_TRAVERSES + CASE * 0.7
    }
  }
  setInterval(regler, 400)

  // construction progressive : une case par passage, dès que son sol est chargé
  let nbCases = 0
  const boucle = () => {
    let reste = 0, fait = 0
    for (const c of cases.values()) {
      if (c.fait) continue
      if (!c.segs.length && !c.ponct.length && !c.app.length) { c.fait = true; continue }
      if (!tuileExiste(c.centre[0], c.centre[1])) { c.fait = true; continue } // secteur absent du jeu
      if (fait >= 3) { reste++; continue }
      if (batirCase(c)) { c.fait = true; fait++; nbCases++ } else reste++
    }
    regler()
    if (reste) setTimeout(boucle, fait ? 120 : 1500)
  }
  boucle()

  // CONTRÔLES (essais) : état de la construction, et écart entre le ballast et la surface réellement dessinée dans un rayon donné
  const w = window as unknown as Record<string, unknown>
  w.__caten = () => ({ poteaux: poteaux.length, sansAppui, recours: poteaux.filter((q) => q.rec).map((q) => [Math.round(q.x), Math.round(q.z)]) })
    w.__railsEtat = () => {
    const cam = (window as unknown as { __pos?: () => number[] }).__pos?.() ?? [0, 0, 0], tri = (m: THREE.Mesh) => (m.geometry.index ? m.geometry.index.count / 3 : 0)
    let base = 0, detailAffiche = 0, detailAvantTri = 0 // detailAvantTri : ce que les détails coûteraient à la distance d'avant (1 100 m)
    for (const c of cases.values()) { const d = Math.hypot(c.centre[0] - cam[0]!, c.centre[1] - cam[2]!); for (const m of c.meshes) { if (m.userData.detail) { if (m.visible) detailAffiche += tri(m); if (d < R_RAILS) detailAvantTri += tri(m) } else if (m.visible) base += tri(m) } }
    return { cases: cases.size, faites: [...cases.values()].filter((c) => c.fait).length, traverses: [...cases.values()].reduce((a, c) => a + (c.traverses?.count ?? 0), 0), voies: vos.length, triBase: base, triDetailAffiches: detailAffiche, triDetailAvant: detailAvantTri }
  }
  w.__aiguillages = () => appareils.map((a) => ({ id: a.id, x: a.x, z: a.z, genre: a.genre, etat: a.etat, cote: a.cote, angle: a.angle, rf: a.rf, fx: a.fx, fz: a.fz, branches: a.br.length, voies: [...new Set(a.br.map((b) => b.vo.v.id))], fait: faits.has(a.id), entree: a.entree?.vo.v.id, droite: a.droite?.vo.v.id, devie: a.devie?.vo.v.id, ldev: a.devie ? Math.round(longBr(a.devie)) : 0, ldroite: a.droite ? Math.round(longBr(a.droite)) : 0, nfin: a.devie ? a.devie.vo.v.ns[a.devie.dir > 0 ? a.devie.vo.v.ns.length - 1 : 0] : 0 }))
  w.__railsStats = () => { let m = 0, t = 0, im = 0; for (const c of cases.values()) { for (const me of c.meshes) { m++; t += (me.geometry.index?.count ?? 0) / 3 } im += c.traverses?.count ?? 0 } return { maillesRails: m, trianglesRails: Math.round(t), traversesInstanciees: im } }
  w.__rails = (rayon = 200) => {
    const cam = (w.__pos as () => number[])(), meshes: THREE.Mesh[] = []
    scene.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && !(m as unknown as THREE.InstancedMesh).isInstancedMesh && m.visible && !m.userData.rail && m.geometry) { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); meshes.push(m) } })
    const bb = new THREE.Box3(), ray = new THREE.Raycaster(), down = new THREE.Vector3(0, -1, 0), o = new THREE.Vector3(), hits: THREE.Intersection[] = []
    const surface = (x: number, y: number, z: number) => { let best = -Infinity; o.set(x, y + 3, z); ray.set(o, down); ray.far = 12; for (const m of meshes) { bb.copy(m.geometry.boundingBox!).applyMatrix4(m.matrixWorld); if (x < bb.min.x || x > bb.max.x || z < bb.min.z || z > bb.max.z) continue; hits.length = 0; m.raycast(ray, hits); for (const h of hits) if (h.point.y > best) best = h.point.y } return best }
    const res: number[][] = []
    for (const c of cases.values()) for (let i = 0; i < c.audit.length; i += 7) {
      const [vid, x, y, z, nx, nz, pont] = c.audit.slice(i, i + 7) as [number, number, number, number, number, number, number]
      if (pont || Math.hypot(x - cam[0]!, z - cam[2]!) > rayon) continue
      const r = [vid, Math.round(x), Math.round(z)]
      for (const d of [-1.9, 0, 1.9]) { const g = surface(x + nx * d, y, z + nz * d); r.push(Number.isFinite(g) ? Math.round((y - g) * 100) / 100 : 99) }
      res.push(r)
    }
    return res
  }
  void nbCases
}
