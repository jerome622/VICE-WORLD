// Retire de la scène tout ce qui se trouve au-delà du mur : terrain lointain, secteurs réels et mer sont découpés exactement sur le tracé.
// Rien n'est effacé sur le disque : tout est refait à chaque chargement, et &exterieur=1 remet l'extérieur visible.
import * as THREE from 'three'

type Pt = [number, number, number] // x, altitude, z
type Test = (x: number, z: number) => boolean

// « dedans » : grille de 4 m pour le gros du travail, et près du mur (moins de 12 m) test exact contre le segment de mur le plus proche
function creerTest(P: Pt[]): Test {
  const R = 4
  let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9
  for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[2]); z1 = Math.max(z1, p[2]) }
  x0 -= 8; z0 -= 8
  const W = Math.ceil((x1 - x0) / R) + 3, H = Math.ceil((z1 - z0) / R) + 3
  const lignes: number[][] = Array.from({ length: H }, () => [])
  const n = P.length
  let aire = 0
  for (let i = 0; i < n; i++) {
    const a = P[i]!, b = P[(i + 1) % n]!
    aire += a[0] * b[2] - b[0] * a[2]
    if (a[2] === b[2]) continue
    const r0 = Math.max(0, Math.ceil((Math.min(a[2], b[2]) - z0) / R)), r1 = Math.min(H - 1, Math.floor((Math.max(a[2], b[2]) - z0) / R))
    for (let r = r0; r <= r1; r++) {
      const z = z0 + r * R
      if ((a[2] <= z && b[2] > z) || (b[2] <= z && a[2] > z)) lignes[r]!.push(a[0] + (z - a[2]) * (b[0] - a[0]) / (b[2] - a[2]))
    }
  }
  const m = new Uint8Array(W * H)
  lignes.forEach((xs, r) => {
    xs.sort((p, q) => p - q)
    for (let k = 0; k + 1 < xs.length; k += 2) for (let c = Math.max(0, Math.ceil((xs[k]! - x0) / R)); c <= Math.min(W - 1, Math.floor((xs[k + 1]! - x0) / R)); c++) m[r * W + c] = 1
  })
  // segments de mur rangés par cases de 16 m
  const C = 16, cases = new Map<number, number[]>(), cle = (i: number, j: number) => i * 100003 + j
  for (let i = 0; i < n; i++) {
    const a = P[i]!, b = P[(i + 1) % n]!, l = Math.hypot(b[0] - a[0], b[2] - a[2]), k = Math.max(1, Math.ceil(l / 4))
    const vus = new Set<number>()
    for (let s = 0; s <= k; s++) {
      const x = a[0] + (b[0] - a[0]) * s / k, z = a[2] + (b[2] - a[2]) * s / k, c = cle(Math.floor(x / C), Math.floor(z / C))
      if (vus.has(c)) continue
      vus.add(c); const l2 = cases.get(c) ?? []; l2.push(i); cases.set(c, l2)
    }
  }
  const sens = aire > 0 ? 1 : -1 // côté « dedans » du segment : à gauche si le contour tourne dans le sens direct
  return (x, z) => {
    const ci = Math.floor(x / C), cj = Math.floor(z / C)
    let meilleur = 1e9, cote = 0
    for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) {
      const l = cases.get(cle(ci + di, cj + dj)); if (!l) continue
      for (const i of l) {
        const a = P[i]!, b = P[(i + 1) % n]!, dx = b[0] - a[0], dz = b[2] - a[2], ll = dx * dx + dz * dz
        const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / ll))
        const d = Math.hypot(x - (a[0] + dx * t), z - (a[2] + dz * t))
        if (d < meilleur) { meilleur = d; cote = dx * (z - a[2]) - dz * (x - a[0]) }
      }
    }
    if (meilleur < 12) return cote * sens > 0
    const c = Math.round((x - x0) / R), r = Math.round((z - z0) / R)
    return c >= 0 && r >= 0 && c < W && r < H && m[r * W + c] === 1
  }
}

// Découpe une géométrie sur le tracé : les triangles entiers dedans sont gardés, dehors retirés, ceux que le mur traverse sont
// subdivisés jusqu'à ~0,7 m (les très grands triangles sont d'abord réduits à 60 m). Tous les attributs sont interpolés.
function decouper(g: THREE.BufferGeometry, mw: THREE.Matrix4, dedans: Test) {
  const pos = g.getAttribute('position') as THREE.BufferAttribute
  const index = g.getIndex()
  const noms = Object.keys(g.attributes).filter((k) => !(g.getAttribute(k) as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute)
  const attrs = noms.map((k) => g.getAttribute(k) as THREE.BufferAttribute)
  const sortie: number[][] = noms.map(() => [])
  const v = new THREE.Vector3()
  const monde = (i: number): [number, number] => { v.fromBufferAttribute(pos, i).applyMatrix4(mw); return [v.x, v.z] }
  const nTri = (index ? index.count : pos.count) / 3
  for (let t = 0; t < nTri; t++) {
    const ia = index ? index.getX(3 * t) : 3 * t, ib = index ? index.getX(3 * t + 1) : 3 * t + 1, ic = index ? index.getX(3 * t + 2) : 3 * t + 2
    const A = monde(ia), B = monde(ib), C = monde(ic)
    const emettre = (s0: number, t0: number, s1: number, t1: number, s2: number, t2: number) => {
      for (const [s, tt] of [[s0, t0], [s1, t1], [s2, t2]] as Array<[number, number]>) {
        attrs.forEach((at, k) => { for (let j = 0; j < at.itemSize; j++) { const a = at.getComponent(ia, j); sortie[k]!.push(a + s * (at.getComponent(ib, j) - a) + tt * (at.getComponent(ic, j) - a)) } })
      }
    }
    const rec = (s0: number, t0: number, s1: number, t1: number, s2: number, t2: number) => {
      const X = (s: number, tt: number): [number, number] => [A[0] + s * (B[0] - A[0]) + tt * (C[0] - A[0]), A[1] + s * (B[1] - A[1]) + tt * (C[1] - A[1])]
      const p0 = X(s0, t0), p1 = X(s1, t1), p2 = X(s2, t2)
      const taille = Math.max(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), Math.hypot(p2[0] - p1[0], p2[1] - p1[1]), Math.hypot(p0[0] - p2[0], p0[1] - p2[1]))
      if (taille <= 60) {
        const e = [p0, p1, p2, [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2], [(p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2], [(p0[0] + p2[0]) / 2, (p0[1] + p2[1]) / 2], [(p0[0] + p1[0] + p2[0]) / 3, (p0[1] + p1[1] + p2[1]) / 3]]
        const n = e.filter((p) => dedans(p[0]!, p[1]!)).length
        if (n === 7) { emettre(s0, t0, s1, t1, s2, t2); return }
        if (n === 0) return
        if (taille <= 0.7) { if (dedans(e[6]![0]!, e[6]![1]!)) emettre(s0, t0, s1, t1, s2, t2); return }
      }
      const a = [(s0 + s1) / 2, (t0 + t1) / 2], b = [(s1 + s2) / 2, (t1 + t2) / 2], c = [(s0 + s2) / 2, (t0 + t2) / 2]
      rec(s0, t0, a[0]!, a[1]!, c[0]!, c[1]!); rec(a[0]!, a[1]!, s1, t1, b[0]!, b[1]!); rec(c[0]!, c[1]!, b[0]!, b[1]!, s2, t2); rec(a[0]!, a[1]!, b[0]!, b[1]!, c[0]!, c[1]!)
    }
    rec(0, 0, 1, 0, 0, 1)
  }
  const ng = new THREE.BufferGeometry()
  noms.forEach((k, i) => ng.setAttribute(k, new THREE.Float32BufferAttribute(sortie[i]!, attrs[i]!.itemSize)))
  return ng
}

function rognerHorizon(racine: THREE.Object3D, dedans: Test) {
  racine.updateWorldMatrix(true, false)
  for (const o of racine.children) {
    const mesh = o as THREE.Mesh
    const ng = decouper(mesh.geometry, mesh.matrixWorld, dedans)
    ng.computeVertexNormals()
    mesh.geometry.dispose(); mesh.geometry = ng
  }
}

// secteurs réels et mer : une fois par seconde, chaque morceau nouveau est gardé (dedans), caché (entièrement dehors) ou découpé (traversé par le mur)
function rognerSecteurs(scene: THREE.Scene, P: Pt[], dedans: Test) {
  const boite = new THREE.Box3()
  const st = { dedans: 0, caches: 0, decoupes: 0, grands: 0, instances: 0, echecs: 0 }
  const murDans = (b: THREE.Box3) => P.some((p) => p[0] >= b.min.x && p[0] <= b.max.x && p[2] >= b.min.z && p[2] <= b.max.z)
  const traiter = (m: THREE.Mesh) => {
    m.userData.rogne = true
    if ((m as THREE.InstancedMesh).isInstancedMesh) { st.instances++; return }
    const g = m.geometry
    if (!g.getAttribute('position')) return
    m.updateWorldMatrix(true, false)
    if (!g.boundingBox) g.computeBoundingBox()
    boite.copy(g.boundingBox!).applyMatrix4(m.matrixWorld)
    if (boite.max.y - boite.min.y > 1000 || boite.max.x - boite.min.x > 8000 || boite.max.z - boite.min.z > 8000) { st.grands++; return } // ciel : hors sujet
    const c = [[boite.min.x, boite.min.z], [boite.max.x, boite.min.z], [boite.min.x, boite.max.z], [boite.max.x, boite.max.z], [(boite.min.x + boite.max.x) / 2, (boite.min.z + boite.max.z) / 2]]
    const n = c.filter((p) => dedans(p[0]!, p[1]!)).length
    const mur = murDans(boite)
    if (n === 5 && !mur) { st.dedans++; return }
    if (n === 0 && !mur) { st.caches++; Object.defineProperty(m, 'visible', { get: () => false, set: () => {} }); return } // main.ts peut réécrire visible : on le fige
    m.geometry = decouper(g, m.matrixWorld, dedans)
    st.decoupes++
  }
  const visiter = (o: THREE.Object3D) => {
    if (o.name === 'enceinte' || o.name === 'horizon') return
    const m = o as THREE.Mesh
    if (m.isMesh && !m.userData.rogne) { try { traiter(m) } catch (e) { st.echecs++; m.userData.rogne = true; console.warn('Rognage : échec sur un morceau', e) } }
    for (const e of o.children) visiter(e)
  }
  setInterval(() => { visiter(scene); const w = (window as unknown as { __enceinteStats?: Record<string, unknown> }).__enceinteStats; if (w) w.rognage = st }, 1000)
}

// mer : le plan de 6 km suit la caméra (main.ts), donc on ne peut pas le découper ; on le remplace par une surface fixe qui épouse le tracé (même matériau, même niveau)
function rognerMer(scene: THREE.Scene, P: Pt[]) {
  const mer = scene.children.find((o) => (o as THREE.Mesh).isMesh && ((o as THREE.Mesh).geometry as THREE.PlaneGeometry).parameters?.width === 6000) as THREE.Mesh | undefined
  if (!mer) return
  const g = new THREE.ShapeGeometry(new THREE.Shape(P.map((p) => new THREE.Vector2(p[0], -p[2])))).rotateX(-Math.PI / 2)
  const neuve = new THREE.Mesh(g, mer.material)
  neuve.position.set(0, mer.position.y, 0); neuve.renderOrder = mer.renderOrder; neuve.receiveShadow = mer.receiveShadow
  neuve.userData.rogne = mer.userData.rogne = true
  scene.add(neuve)
  mer.visible = false
}

export function rognerExterieur(scene: THREE.Scene, P: Pt[]) {
  if (new URLSearchParams(location.search).get('exterieur') === '1') return // pour comparer avec l'état d'avant
  const dedans = creerTest(P)
  const horizon = scene.getObjectByName('horizon')
  if (horizon) rognerHorizon(horizon, dedans)
  rognerMer(scene, P)
  rognerSecteurs(scene, P, dedans)
}
