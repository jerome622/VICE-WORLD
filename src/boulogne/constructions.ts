// Constructions posées à la main (onglet Remparts de l'éditeur) : blocs, tours rondes et sols à main levée.
// Elles sont dessinées pareil dans l'éditeur et dans le jeu ; y est une altitude absolue (pas de relief à relire).
import * as THREE from 'three'
import type { Construction, Incline } from './mes-objets.ts'
import type { Materials } from './hd.ts'

export const MATIERES_MUR: Record<string, string> = { rempart: 'Pierre du rempart', moellon: 'Moellons', taille: 'Pierre de taille', roche: 'Roche', beton: 'Béton', brique: 'Brique', bois: 'Bois', metal: 'Métal', blanc: 'Blanc', ardoise: 'Ardoise' }
export const MATIERES_SOL: Record<string, string> = { pave_gres: 'Pavés de grès', pave_lille: 'Pavés de Lille', paves: 'Pavés gris', herbe: 'Herbe', allee: 'Allée de terre', asphalte: 'Asphalte', trottoir: 'Trottoir', trottoir_chaud: 'Trottoir clair', dalle_sombre: 'Dalles sombres', bande_brique: 'Bande de brique', bordure: 'Bordure', plat: 'Terre grise' }
// les pièces et dimensions que le jeu utilise pour les remparts (monuments.ts) ; l = longueur, h = hauteur, e = épaisseur, r = rayon
export const PIECES: Record<string, { nom: string; type: 'bloc' | 'tour'; l: number; h: number; e: number; r: number; matiere: string }> = {
  mur_haut: { nom: 'Mur haut (courtine)', type: 'bloc', l: 6, h: 7, e: 1.8, r: 0, matiere: 'rempart' },
  mur_bas: { nom: 'Mur bas', type: 'bloc', l: 6, h: 2.4, e: 0.6, r: 0, matiere: 'rempart' },
  talus: { nom: 'Talus de pied', type: 'bloc', l: 6, h: 2.4, e: 2.3, r: 0, matiere: 'rempart' },
  ronde: { nom: 'Chemin de ronde', type: 'bloc', l: 6, h: 0.5, e: 3, r: 0, matiere: 'taille' },
  parapet: { nom: 'Parapet', type: 'bloc', l: 6, h: 0.95, e: 0.45, r: 0, matiere: 'rempart' },
  couronnement: { nom: 'Couronnement', type: 'bloc', l: 6, h: 0.22, e: 2.05, r: 0, matiere: 'taille' },
  marche: { nom: 'Marche d\'escalier', type: 'bloc', l: 1.6, h: 0.2, e: 0.4, r: 0, matiere: 'taille' },
  bloc: { nom: 'Bloc libre', type: 'bloc', l: 2, h: 2, e: 2, r: 0, matiere: 'rempart' },
  tour: { nom: 'Tour ronde', type: 'tour', l: 0, h: 12, e: 0, r: 3.6, matiere: 'rempart' },
  petite_tour: { nom: 'Petite tour', type: 'tour', l: 0, h: 8, e: 0, r: 2, matiere: 'rempart' },
}

// texture projetée selon l'axe dominant (comme les monuments) ; metres = taille réelle couverte par une texture
function habiller(source: THREE.BufferGeometry, metres: number) {
  const g = source.index ? source.toNonIndexed() : source
  const p = g.attributes.position!, n = g.attributes.normal!, uv = new Float32Array(p.count * 2), blanc = new Float32Array(p.count * 3).fill(1)
  for (let i = 0; i < p.count; i++) {
    const plat = Math.abs(n.getY(i)) > 0.7
    uv[i * 2] = (plat || Math.abs(n.getZ(i)) > Math.abs(n.getX(i)) ? p.getX(i) : p.getZ(i)) / metres
    uv[i * 2 + 1] = (plat ? p.getZ(i) : p.getY(i)) / metres
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  g.setAttribute('color', new THREE.BufferAttribute(blanc, 3))
  g.clearGroups()
  return g
}

function sol(c: Construction) {
  const pts = c.pts
  if (c.largeur > 0) {
    const v: number[] = []
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i]!, b = pts[i + 1]!, dx = b[0]! - a[0]!, dz = b[2]! - a[2]!, len = Math.hypot(dx, dz)
      if (len < 1e-3) continue
      const nx = -dz / len * c.largeur / 2, nz = dx / len * c.largeur / 2, ya = a[1]! + 0.06, yb = b[1]! + 0.06
      const A = [a[0]! + nx, ya, a[2]! + nz], B = [a[0]! - nx, ya, a[2]! - nz], C = [b[0]! + nx, yb, b[2]! + nz], D = [b[0]! - nx, yb, b[2]! - nz]
      v.push(...A, ...C, ...B, ...B, ...C, ...D)
    }
    if (!v.length) return null
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3))
    g.setAttribute('normal', new THREE.Float32BufferAttribute(Array.from({ length: v.length / 3 }, () => [0, 1, 0]).flat(), 3))
    return habiller(g, 1)
  }
  if (pts.length < 3) return null
  const g = new THREE.ShapeGeometry(new THREE.Shape(pts.map((q) => new THREE.Vector2(q[0]!, -q[2]!)))).rotateX(-Math.PI / 2)
  g.translate(0, pts.reduce((a, q) => a + q[1]!, 0) / pts.length + 0.06, 0)
  return habiller(g, 1)
}

export function batir(list: Construction[], mur: (nom: string) => THREE.Material | undefined, solMat: (nom: string) => THREE.Material | undefined) {
  const group = new THREE.Group()
  for (const c of list) {
    // rotation autour du centre de la base : q (trois anneaux de l'éditeur) ou simple angle
    const q = c.q ? new THREE.Quaternion(...(c.q as [number, number, number, number])) : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), c.angle)
    const geometry = c.type === 'tour' ? habiller(new THREE.CylinderGeometry(c.r, c.r * 1.08, c.h, 20).translate(0, c.h / 2, 0).applyQuaternion(q).translate(c.x, c.y, c.z), 4)
      : c.type === 'bloc' ? habiller(new THREE.BoxGeometry(c.l, c.h, c.e).translate(0, c.h / 2, 0).applyQuaternion(q).translate(c.x, c.y, c.z), 4)
        : sol(c)
    const material = c.type === 'sol' ? solMat(c.matiere) : mur(c.matiere)
    if (!geometry || !material) continue
    const mesh = new THREE.Mesh(geometry, material)
    mesh.userData.cons = c.id
    mesh.castShadow = c.type !== 'sol'; mesh.receiveShadow = true
    group.add(mesh)
  }
  return group
}

// éléments inclinés avec les trois anneaux : chaque objet est dessiné seul, à l'origine, puis posé et tourné (rotation complète q)
export function batirInclines(list: Incline[], materials: Materials) {
  const group = new THREE.Group(), zero = { x: 0, y: 0, z: 0 }
  for (const e of list) {
    const one = new THREE.Group()
    if (e.genre === 'piece') {
      const d = e.dim.map((v) => v * e.taille) as [number, number, number]
      one.add(new THREE.Mesh(new THREE.BoxGeometry(...d), e.nature.includes('glass') ? materials.glass : new THREE.MeshStandardMaterial({ color: e.couleur, roughness: 0.75 })))
    } else if (e.type === 'arbre') one.add(materials.nature.build([{ ...zero, size: e.taille, kind: e.variante, turn: 0 }], [], [], true))
    else if (e.type === 'voiture') one.add(materials.nature.build([], [], [{ ...zero, angle: 0, color: e.couleur }], true))
    else if (e.type === 'lampadaire') for (const m of materials.lights.build([{ ...zero, angle: 0, real: false }], false)) one.add(m)
    else one.add(materials.nature.build([], [{ ...zero, angle: 0, kind: e.type as 'haie' | 'jardiniere' | 'banc' | 'poubelle' }], [], true))
    one.position.set(e.x, e.y, e.z)
    one.quaternion.set(e.q[0]!, e.q[1]!, e.q[2]!, e.q[3]!)
    one.traverse((o) => { o.userData.incl = e.cle })
    group.add(one)
  }
  return group
}
