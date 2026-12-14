// Réseau ferroviaire ACTUEL de Boulogne-sur-Mer et des communes voisines.
// Données : public/data/boulogne/rails-actuel.json (OpenStreetMap, voies railway=rail ; voir tools/boulogne/rails-actuel.mjs).
// Chaque voie est lissée, posée sur le relief, puis construite par cases de 250 m dès que le sol de la case est chargé :
// ballast, deux rails à profil réel (écartement 1,435 m), traverses béton (près de la caméra), passages à niveau affleurants,
// ponts (tablier à altitude interpolée entre les culées, piles si le vide dépasse 2 m), quais, heurtoirs, signaux, portails de tunnel.
// Pas dessinés : tunnels (sous terre), caténaires, lames et cœurs d'aiguillage, barrières de passage à niveau.
import * as THREE from 'three'

type Voie = { id: number; t: string; b: number; tn: number; e: number; ns: number[]; pts: number[] }
type Ponct = { id: number; x: number; z: number }
type Quai = { id: number; pts: number[]; ferme: boolean }
type Donnees = { voies: Voie[]; aig: Ponct[]; heur: Ponct[]; sig: Ponct[]; pn: Ponct[]; quais: Quai[] }
type Dense = { x: number; z: number; s: number }
type Vo = { v: Voie; d: Dense[]; raw: number[]; dpn: number[]; long: number }
type Seg = { vo: Vo; a: number; e: number }
type Tampons = Record<string, Maillage>
type Case = { segs: Seg[]; ponct: ((M: Tampons) => boolean)[]; fait: boolean; meshes: THREE.Mesh[]; traverses: THREE.InstancedMesh | null; centre: [number, number]; audit: number[] }

const PAS = 2.5 // espacement des stations (m)
const CASE = 250 // taille d'une case (alignée sur les secteurs, qui commencent à -3250, multiple de 250)
const ORIGINE_CASE = -3250
const ECART = 0.7175 // demi-entraxe des rails (écartement 1,435 m)
const R_RAILS = 1100 // distance d'affichage des cases (m)
const R_TRAVERSES = 170 // distance d'affichage des traverses 3D (m)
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
  // boîte dont l'axe x local est tourné de yaw (même convention que les traverses : yaw = atan2(-nz, nx) donne l'axe x selon la normale latérale)
  boite(cx: number, cy: number, cz: number, lx: number, ly: number, lz: number, yaw: number) {
    const co = Math.cos(yaw), si = Math.sin(yaw), b0 = this.pos.length / 3
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) { const x = sx * lx / 2, z = sz * lz / 2; this.pos.push(cx + x * co + z * si, cy + sy * ly / 2, cz - x * si + z * co) }
    for (const q of [[0, 1, 3, 2], [4, 6, 7, 5], [0, 4, 5, 1], [2, 3, 7, 6], [0, 2, 6, 4], [1, 5, 7, 3]]) this.idx.push(b0 + q[0]!, b0 + q[1]!, b0 + q[2]!, b0 + q[0]!, b0 + q[2]!, b0 + q[3]!)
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
    rail: std({ color: 0x7a6f68, roughness: 0.45, metalness: 0.7, envMapIntensity: 0.6 }),
    beton: std({ color: 0xaaa69d, roughness: 0.9, envMapIntensity: 0.25 }),
    acier: std({ color: 0x474b50, roughness: 0.6, metalness: 0.5, envMapIntensity: 0.4 }),
    pierre: std({ color: 0x8a7f72, roughness: 0.95, envMapIntensity: 0.2 }),
    noir: std({ color: 0x0c0c0e, roughness: 1 }),
    rouge: std({ color: 0xb02020, roughness: 0.7 }),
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
    if (!c) { c = { segs: [], ponct: [], fait: false, meshes: [], traverses: null, centre: [ORIGINE_CASE + (cx + 0.5) * CASE, ORIGINE_CASE + (cz + 0.5) * CASE], audit: [] }; cases.set(k, c) }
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
      out.push(vo.raw[i]! + (t / k - vo.raw[i]!) * w)
    }
    return out
  }
  const tangente = (vo: Vo, x: number, z: number) => { // direction de la voie au point le plus proche
    let bi = 0, bd = 1e9; for (let i = 0; i < vo.d.length; i++) { const e = Math.hypot(vo.d[i]!.x - x, vo.d[i]!.z - z); if (e < bd) { bd = e; bi = i } }
    const a = vo.d[Math.max(0, bi - 1)]!, b = vo.d[Math.min(vo.d.length - 1, bi + 1)]!, l = Math.hypot(b.x - a.x, b.z - a.z) || 1
    return { dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, i: bi }
  }
  const avecNoeud = (id: number) => vos.find((q) => q.v.ns.includes(id))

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
  // signaux : mât à 2,7 m de l'axe de la voie (côté droit de la direction de dessin ; le côté réel n'est pas documenté)
  for (const s of data.sig) {
    const vo = avecNoeud(s.id); if (!vo) continue
    const t = tangente(vo, s.x, s.z), px = s.x - t.dz * 2.7, pz = s.z + t.dx * 2.7, yaw = yawDe(t.dx, t.dz)
    caseDe(px, pz).ponct.push((M) => {
      const g = groundAt(px, pz); if (g === null) return false
      M.acier!.boite(px, g + 2.2, pz, 0.14, 4.4, 0.14, yaw)
      M.noir!.boite(px, g + 4.2, pz, 0.5, 1.1, 0.3, yaw)
      M.rouge!.boite(px, g + 4.0, pz, 0.34, 0.34, 0.34, yaw)
      return true
    })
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
      return true
    })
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
      for (const sgn of [-1, 1]) M.rail!.balayer(st, RAIL, true, sgn * ECART, H_TRAVERSE - H_BALLAST)
      for (let i = 0; i < st.length; i += 4) audit.push(sg.vo.v.id, st[i]!.x, st[i]!.y, st[i]!.z, st[i]!.nx, st[i]!.nz, sg.vo.v.b)
      for (let i = 0; i + 1 < st.length; i++) { // traverses tous les 0,6 m, sauf dans les passages à niveau
        const A = st[i]!, B = st[i + 1]!, L = Math.hypot(B.x - A.x, B.z - A.z), k = Math.max(1, Math.round(L / 0.6))
        for (let j = 0; j < k; j++) {
          const t = j / k, x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, y = A.y + (B.y - A.y) * t
          let nx = A.nx + (B.nx - A.nx) * t, nz = A.nz + (B.nz - A.nz) * t; const nl = Math.hypot(nx, nz) || 1; nx /= nl; nz /= nl
          let proche = 99; for (const q of data.pn) { const e = Math.hypot(x - q.x, z - q.z); if (e < proche) proche = e }
          if (proche < R_PN - 0.4) continue
          trav.push(x, y + H_TRAVERSE - H_BALLAST - 0.1, z, Math.atan2(-nz, nx))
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
    for (const f of c.ponct) if (!f(M)) return false
    for (const [cle, m] of Object.entries(M)) {
      if (m.vide) continue
      const mesh = new THREE.Mesh(m.geometrie(cle === 'ballast'), mats[cle]); mesh.receiveShadow = true; mesh.userData.rail = true; mesh.visible = false
      scene.add(mesh); c.meshes.push(mesh)
    }
    if (trav.length) {
      const im = new THREE.InstancedMesh(traverseGeo, traverseMat, trav.length / 4), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), sc = new THREE.Vector3(1, 1, 1), pos = new THREE.Vector3()
      for (let i = 0; i < trav.length; i += 4) { q.setFromAxisAngle(up, trav[i + 3]!); m4.compose(pos.set(trav[i]!, trav[i + 1]!, trav[i + 2]!), q, sc); im.setMatrixAt(i / 4, m4) }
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
      for (const m of c.meshes) m.visible = d < R_RAILS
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
      if (!c.segs.length && !c.ponct.length) { c.fait = true; continue }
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
  w.__railsEtat = () => ({ cases: cases.size, faites: [...cases.values()].filter((c) => c.fait).length, traverses: [...cases.values()].reduce((a, c) => a + (c.traverses?.count ?? 0), 0), voies: vos.length })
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
