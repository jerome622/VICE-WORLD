// Éditeur (&editeur=1) : cliquer sur ce que le jeu dessine pour le déplacer, tourner, agrandir, recolorer ou retirer.
// - vos objets (arbres, haies, bancs, voitures, lampadaires…) : posés et dessinés par l'éditeur ;
// - éléments du jeu : arbres, haies, bancs, voitures, lampadaires, PIÈCES (fenêtres, volets, cheminées, clôtures, bornes…), enseignes,
//   bâtiments et voies (masquer), monuments entiers (masquer, déplacer, tourner, agrandir).
// Les corrections sont notées dans mes-objets.json, l'original n'est jamais écrasé.
import * as THREE from 'three'
import { TransformControls } from 'three/addons/controls/TransformControls.js'
import type { Box } from './batiments.ts'
import type { District, Materials } from './hd.ts'
import { NOMS, PEINTURES, constructions, inclines, enregistrer, etat, listeCorrections, objets, pieceCorrigee, remplacer, remplacerConstructions, remplacerCorrections, restaurer, type Construction, type Correction, type MonObjet, type Type } from './mes-objets.ts'
import { MATIERES_MUR, MATIERES_SOL, PIECES, batir, batirInclines } from './constructions.ts'

type Monuments = { root: THREE.Object3D; edition: { appliquer(list: Correction[]): void; murs: number[][]; matieres: Record<string, THREE.Material>; centre(root: THREE.Object3D): THREE.Vector3 | null } }
type Options = { scene: THREE.Scene; camera: THREE.PerspectiveCamera; canvas: HTMLElement; materials: Materials; groundAt: (x: number, z: number) => number; districts: () => District[]; monuments: Monuments }
type Sel =
  | { genre: 'mien'; id: number }
  | { genre: 'jeu'; cle: string; d: District }
  | { genre: 'bat'; d: District; n: number }
  | { genre: 'piece'; cle: string; d: District; base: Box; nature: string }
  | { genre: 'enseigne'; cle: string; d: District }
  | { genre: 'route'; d: District; index: number }
  | { genre: 'monument'; nom: string }
  | { genre: 'mur'; index: number }
  | { genre: 'cons'; id: number }
type It = { x: number; y: number; z: number; angle?: number; turn?: number; size?: number; kind?: number | string; color?: string }
type Genre = Type | 'batiment' | 'piece' | 'enseigne' | 'route' | 'monument' | 'mur' | 'construction'
type Vue = { type: Genre; nom: string; x: number; y: number; z: number; angle: number; taille: number; variante: number; couleur: string; origine: string; detail: string; modifie: boolean; deplacable: boolean }
type Patch = Partial<{ x: number; y: number; z: number; angle: number; taille: number; variante: number; couleur: string }>

const radius = (type: Genre, taille: number) => type === 'voiture' ? 2.4 : type === 'arbre' ? 0.4 + 1.2 * taille : 1.2
const NATURES: Record<string, string> = { boxes: 'Pièce (boîte)', glass: 'Vitre', discs: 'Disque (plaque, bouche)', rounds: 'Pièce ronde', blobs: 'Boule (buisson, feuillage)' }
const nomPiece = (nature: string) => NATURES[nature.replace('own.', '')] ?? 'Pièce'

export function createEditeur({ scene, camera, canvas, materials, groundAt, districts, monuments }: Options) {
  const types = Object.keys(NOMS) as Type[]
  // gizmo comme dans un logiciel 3D : flèches colorées pour déplacer, anneau pour tourner (créé avant les écouteurs de la souris)
  let mode: 'translate' | 'rotate' = 'translate', geste: { moved: boolean } | null = null
  const cible = new THREE.Object3D()
  // les anneaux de rotation sont toujours affichés avec les flèches, un peu plus grands ; créés en premier : s'ils se recouvrent, l'anneau est saisi avant la flèche
  const anneaux = new TransformControls(camera, canvas)
  anneaux.setMode('rotate'); anneaux.setSize(1.1); anneaux.setSpace('world')
  const gizmo = new TransformControls(camera, canvas)
  gizmo.setSize(0.7); gizmo.setSpace('world')
  // options des outils (mémorisées dans le navigateur) : flèches et anneaux affichés ou non, taille
  const reglage = JSON.parse(localStorage.getItem('editeur-outils') ?? '{}') as { fleches?: boolean; anneaux?: boolean; taille?: number }
  let flechesOn = reglage.fleches ?? true, anneauxOn = reglage.anneaux ?? true, tailleOutils = reglage.taille ?? 1
  const tailles = () => { gizmo.setSize(0.7 * tailleOutils); anneaux.setSize(1.1 * tailleOutils) }
  tailles()
  const memoriser = () => localStorage.setItem('editeur-outils', JSON.stringify({ fleches: flechesOn, anneaux: anneauxOn, taille: tailleOutils }))
  scene.add(cible, gizmo.getHelper(), anneaux.getHelper())
  const enHauteur = (t: Genre) => t === 'batiment' || t === 'route' || t === 'piece' || t === 'enseigne' || t === 'monument' || t === 'mur' || t === 'construction'
  let armed: Type | null = null, sel: Sel | null = null, couleur = PEINTURES[0]!, group: THREE.Group | null = null
  let defaut = 0 // rotation proposée aux nouveaux objets
  let onglet: 'objets' | 'remparts' | 'sol' = 'objets', armedCons: string | null = null, matSol = 'pave_gres', largeurNouv = 4, trace: number[][] | null = null
  let poignee: { id: number; i: number } | null = null, poignees: THREE.Group | null = null // point d'un sol en cours de déformation, poignées affichées
  const passe: string[] = [], futur: string[] = []
  const correctionDe = (cle: string) => listeCorrections().find((c) => c.cle === cle)
  const entree = (s: Extract<Sel, { genre: 'jeu' }>) => s.d.edition.registre.find((e) => e.cle === s.cle)
  const siteDe = (nom: string) => monuments.root.children.find((c) => c.name === nom)

  // ---- lecture de l'élément sélectionné
  function vue(s: Sel | null): Vue | null {
    if (!s) return null
    const base = { y: 0, variante: 0, couleur, detail: '', taille: 1, angle: 0 }
    if (s.genre === 'mur') {
      const w = monuments.edition.murs[s.index]
      if (!w) return null
      const c = correctionDe(`mur:${s.index}`), top = w[5]! + (c?.y ?? 0)
      return { ...base, type: 'mur', angle: c?.angle ?? 0, nom: `Mur du rempart n° ${s.index}`, x: (w[0]! + w[2]!) / 2 + (c?.x ?? 0), y: top, z: (w[1]! + w[3]!) / 2 + (c?.z ?? 0), detail: `longueur ${Math.hypot(w[2]! - w[0]!, w[3]! - w[1]!).toFixed(1)} m · hauteur du mur ${(top - w[4]!).toFixed(1)} m`, origine: 'rempart du jeu', modifie: !!c, deplacable: true }
    }
    if (s.genre === 'cons') {
      const c = constructions().find((q) => q.id === s.id)
      if (!c) return null
      const n = c.pts.length || 1, sol = c.type === 'sol'
      return { ...base, type: 'construction', nom: c.type === 'tour' ? 'Tour ronde' : sol ? (c.largeur > 0 ? 'Sol : bande' : 'Sol : zone') : 'Bloc de rempart', x: sol ? c.pts.reduce((a, q) => a + q[0]!, 0) / n : c.x, y: sol ? c.pts.reduce((a, q) => a + q[1]!, 0) / n : c.y, z: sol ? c.pts.reduce((a, q) => a + q[2]!, 0) / n : c.z, angle: c.angle, couleur, detail: sol ? `${n} points` : c.type === 'tour' ? `rayon ${c.r} m · haut ${c.h} m` : `${c.l} × ${c.h} × ${c.e} m`, origine: 'posé par vous', modifie: false, deplacable: true }
    }
    if (s.genre === 'mien') {
      const o = objets().find((q) => q.id === s.id)
      return o ? { ...base, type: o.type, nom: NOMS[o.type], x: o.x, z: o.z, angle: o.angle, taille: o.taille, variante: o.variante, couleur: o.couleur, origine: 'posé par vous', modifie: false, deplacable: true } : null
    }
    if (s.genre === 'jeu') {
      const e = entree(s)
      const cq = correctionDe(s.cle)
      if (!e || (s.d.edition.absent(e.item) && !cq?.q)) return null
      const it = (cq?.q ? { x: cq.x!, y: cq.y ?? 0, z: cq.z!, turn: cq.angle ?? 0, size: cq.taille ?? 1, kind: cq.variante ?? 0, color: cq.couleur } : e.item) as It
      return { ...base, type: e.type, nom: NOMS[e.type], x: it.x, y: it.y, z: it.z, angle: it.turn ?? it.angle ?? 0, taille: it.size ?? 1, variante: typeof it.kind === 'number' ? it.kind : 0, couleur: it.color ?? couleur, origine: 'dessiné par le jeu', modifie: !!correctionDe(s.cle), deplacable: true }
    }
    if (s.genre === 'piece') {
      const c = correctionDe(s.cle), b = pieceCorrigee(s.base, c)
      return { ...base, type: 'piece', nom: nomPiece(s.nature), x: b[0], y: b[1], z: b[2], angle: b[6], taille: c?.echelle ?? 1, couleur: b[7], detail: `${b[3].toFixed(2)} × ${b[4].toFixed(2)} × ${b[5].toFixed(2)} m`, origine: 'dessiné par le jeu', modifie: !!c, deplacable: true }
    }
    if (s.genre === 'enseigne') {
      const e = s.d.edition.enseigne(s.cle)
      return e ? { ...base, type: 'enseigne', nom: `Enseigne « ${e.s.text} »`, x: e.s.x, y: e.s.y, z: e.s.z, angle: e.s.angle, origine: 'dessinée par le jeu', modifie: !!correctionDe(s.cle), deplacable: true } : null
    }
    if (s.genre === 'route') {
      const r = s.d.edition.route(s.index)
      if (!r) return null
      const m = r.pts[Math.floor(r.pts.length / 2)]!, cr = correctionDe(`route:${s.d.edition.secteur}:${s.index}`)
      return { ...base, type: 'route', nom: `Voie : ${r.kind}`, x: m[0] + (cr?.x ?? 0), y: groundAt(m[0], m[2]) + (cr?.y ?? 0), z: m[2] + (cr?.z ?? 0), angle: cr?.angle ?? 0, detail: `largeur ${r.w.toFixed(1)} m`, origine: `secteur ${s.d.edition.secteur}`, modifie: !!cr && !cr.supprime, deplacable: true }
    }
    if (s.genre === 'monument') {
      const root = siteDe(s.nom), centre = root && monuments.edition.centre(root), c = correctionDe(`monument:${s.nom}`)
      return centre ? { ...base, type: 'monument', nom: `Monument : ${s.nom}`, x: centre.x, y: centre.y, z: centre.z, angle: c?.angle ?? 0, taille: c?.echelle ?? 1, origine: 'ensemble entier', modifie: !!c, deplacable: true } : null
    }
    const pts = s.d.edition.emprise(s.n)
    if (!pts.length) return null
    const cb = correctionDe(`bat:${s.d.edition.secteur}:${s.n}`), bx = (Math.min(...pts.map((p) => p.x)) + Math.max(...pts.map((p) => p.x))) / 2, bz = (Math.min(...pts.map((p) => p.y)) + Math.max(...pts.map((p) => p.y))) / 2
    return { ...base, type: 'batiment', nom: `Bâtiment n° ${s.n}`, x: bx + (cb?.x ?? 0), y: groundAt(bx, bz) + (cb?.y ?? 0), z: bz + (cb?.z ?? 0), angle: cb?.angle ?? 0, origine: `secteur ${s.d.edition.secteur}`, modifie: !!cb && !cb.supprime, deplacable: true }
  }
  const radiusOf = (v: Vue) => radius(v.type, v.taille)

  // ---- marques à l'écran : cercle vert = curseur, cercle jaune = objet, contour jaune = pièce, bâtiment, voie, monument
  const marker = (color: string, inner: number, outer: number) => {
    const m = new THREE.Mesh(new THREE.RingGeometry(inner, outer, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color, depthTest: false, transparent: true, opacity: 0.9 }))
    m.renderOrder = 999; m.visible = false; scene.add(m); return m
  }
  const cursor = marker('#7CFF9B', 0.5, 0.7), chosen = marker('#FFD34D', 0.9, 1.15)
  let outline: THREE.Object3D | null = null
  const lineMat = () => new THREE.LineBasicMaterial({ color: '#FFD34D', depthTest: false })
  const setMarker = (m: THREE.Mesh, x: number, z: number, r?: number) => { m.position.set(x, groundAt(x, z) + 0.08, z); if (r) m.scale.setScalar(r); m.visible = true }
  const boite = (x: number, y: number, z: number, w: number, h: number, d: number, angle: number) => {
    const l = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), lineMat())
    l.scale.set(w + 0.08, h + 0.08, d + 0.08); l.position.set(x, y, z); l.rotation.y = angle; return l
  }
  function showSelection() {
    if (outline) { outline.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose() }); outline.removeFromParent(); outline = null }
    const v = vue(sel)
    if (poignees) { poignees.traverse((o) => { (o as THREE.Mesh).geometry?.dispose() }); poignees.removeFromParent(); poignees = null }
    chosen.visible = false
    if (!v || !sel) { updateGizmo(); return }
    if (sel.genre === 'bat') {
      const pts = sel.d.edition.emprise(sel.n)
      outline = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts.map((p) => new THREE.Vector3(p.x, groundAt(p.x, p.y) + 0.4, p.y))), lineMat())
    } else if (sel.genre === 'route') {
      const r = sel.d.edition.route(sel.index)!
      outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(r.pts.map((p) => new THREE.Vector3(p[0], groundAt(p[0], p[2]) + 0.4, p[2]))), lineMat())
    } else if (sel.genre === 'piece') {
      const b = pieceCorrigee(sel.base, correctionDe(sel.cle))
      outline = boite(b[0], b[1], b[2], b[3], b[4], b[5], b[6])
    } else if (sel.genre === 'enseigne') {
      const e = sel.d.edition.enseigne(sel.cle)!
      outline = boite(e.s.x, e.s.y, e.s.z, e.s.width, 0.7, 0.15, e.s.angle)
    } else if (sel.genre === 'mur') {
      const w = monuments.edition.murs[sel.index]!, c = correctionDe(`mur:${sel.index}`), x0 = w[0]! + (c?.x ?? 0), z0 = w[1]! + (c?.z ?? 0), x1 = w[2]! + (c?.x ?? 0), z1 = w[3]! + (c?.z ?? 0), top = w[5]! + (c?.y ?? 0)
      outline = boite((x0 + x1) / 2, (w[4]! + top) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, z1 - z0), top - w[4]!, 2, Math.atan2(-(z1 - z0), x1 - x0))
    } else if (sel.genre === 'cons') {
      let mesh: THREE.Object3D | undefined
      group?.traverse((o) => { if (o.userData.cons === (sel as { id: number }).id) mesh = o })
      if (mesh) { outline = new THREE.Box3Helper(new THREE.Box3().setFromObject(mesh), new THREE.Color('#FFD34D')); ((outline as THREE.Box3Helper).material as THREE.Material).depthTest = false }
    } else if (sel.genre === 'monument') {
      outline = new THREE.Box3Helper(new THREE.Box3().setFromObject(siteDe(sel.nom)!), new THREE.Color('#FFD34D'))
      ;((outline as THREE.Box3Helper).material as THREE.Material).depthTest = false
    } else if (!v.deplacable) setMarker(chosen, v.x, v.z, radiusOf(v)) // les flèches et anneaux marquent déjà ce qui est choisi
    if (outline) { outline.renderOrder = 999; scene.add(outline) }
    const c = solChoisi()
    if (c) {
      // poignées : points jaunes = sommets (glisser), points verts = milieux (cliquer pour ajouter un sommet)
      poignees = new THREE.Group()
      const bille = (x: number, y: number, z: number, r: number, color: string) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), new THREE.MeshBasicMaterial({ color, depthTest: false }))
        m.position.set(x, y + 0.3, z); m.renderOrder = 1000; poignees!.add(m)
      }
      c.pts.forEach((p, i) => {
        bille(p[0]!, p[1]!, p[2]!, rayonPoignee(p[0]!, p[1]!, p[2]!) * 0.7, '#FFD34D')
        const q = c.pts[(i + 1) % c.pts.length]!
        if (c.largeur > 0 ? i + 1 < c.pts.length : true) bille((p[0]! + q[0]!) / 2, (p[1]! + q[1]!) / 2, (p[2]! + q[2]!) / 2, rayonPoignee(p[0]!, p[1]!, p[2]!) * 0.4, '#7CFF9B')
      })
      scene.add(poignees)
    }
    updateGizmo()
  }
  function updateGizmo() {
    if (gizmo.dragging || anneaux.dragging) return
    const v = vue(sel)
    const tourne = !!v
    const plein = peutPencher(sel), q = qDe(sel)
    if (!v || !v.deplacable) { gizmo.detach(); anneaux.detach(); return }
    if (!flechesOn) gizmo.detach()
    if (!anneauxOn) anneaux.detach()
    cible.position.set(v.x, enHauteur(v.type) ? v.y : groundAt(v.x, v.z), v.z)
    if (q) cible.quaternion.set(q[0]!, q[1]!, q[2]!, q[3]!); else cible.quaternion.setFromAxisAngle(new THREE.Vector3(0, 1, 0), v.angle)
    gizmo.showX = gizmo.showZ = true; gizmo.showY = enHauteur(v.type)
    if (flechesOn) gizmo.attach(cible)
    // trois anneaux (rouge, vert, bleu) quand l'élément sait pivoter dans tous les sens ; un seul (vertical) pour le reste ; aucun pour murs et sols
    if (!tourne || !anneauxOn) { anneaux.detach(); return }
    anneaux.showX = anneaux.showZ = plein; anneaux.showY = true
    anneaux.attach(cible)
  }
  // rotation complète possible : objets, éléments du jeu, pièces en boîte ou vitre, blocs, tours et monuments (le reste ne tourne que sur la verticale)
  const peutPencher = (s: Sel | null) => s?.genre === 'bat' || s?.genre === 'route' || s?.genre === 'mien' || s?.genre === 'jeu' || s?.genre === 'monument' || (s?.genre === 'piece' && /boxes|glass/.test(s.nature)) || s?.genre === 'cons'
  const qDe = (s: Sel | null): number[] | undefined => !s ? undefined : s.genre === 'mien' ? objets().find((o) => o.id === s.id)?.q : s.genre === 'cons' ? constructions().find((o) => o.id === s.id)?.q : s.genre === 'monument' ? correctionDe(`monument:${s.nom}`)?.q : s.genre === 'bat' ? correctionDe(`bat:${s.d.edition.secteur}:${s.n}`)?.q : s.genre === 'route' ? correctionDe(`route:${s.d.edition.secteur}:${s.index}`)?.q : 'cle' in s ? correctionDe(s.cle)?.q : undefined
  const yaw = (q: number[], d: number) => { const r = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), d).multiply(new THREE.Quaternion(q[0], q[1], q[2], q[3])); return [r.x, r.y, r.z, r.w] }
  // enregistre la rotation complète donnée par les anneaux
  function appliquerQ(s: Sel, q: number[], v: Vue) {
    const a = 2 * Math.atan2(q[1]!, q[3]!)
    if (s.genre === 'mien') { const o = objets().find((r) => r.id === s.id)!; o.q = q; o.angle = a; o.y ??= groundAt(o.x, o.z) }
    else if (s.genre === 'cons') {
      const o = constructions().find((r) => r.id === s.id)!
      if (o.type === 'sol') { // sol : les points tournent autour de leur centre (la rotation est repartie de zéro à chaque geste)
        const n = o.pts.length || 1, cx = o.pts.reduce((t, p) => t + p[0]!, 0) / n, cy = o.pts.reduce((t, p) => t + p[1]!, 0) / n, cz = o.pts.reduce((t, p) => t + p[2]!, 0) / n, r = new THREE.Quaternion(q[0], q[1], q[2], q[3])
        o.pts = o.pts.map((p) => { const w = new THREE.Vector3(p[0]! - cx, p[1]! - cy, p[2]! - cz).applyQuaternion(r); return [cx + w.x, cy + w.y, cz + w.z] })
      } else { o.q = q; o.angle = a }
    }
    else if (s.genre === 'jeu') { const e = entree(s)!; corrige(s.cle, e.type, { x: v.x, z: v.z, y: correctionDe(s.cle)?.y ?? (e.item as It).y, angle: a, taille: v.taille, variante: v.variante, ...(e.type === 'voiture' ? { couleur: v.couleur } : {}), q }); s.d.edition.corriger([[v.x, v.z]]) }
    else if (s.genre === 'piece') { corrige(s.cle, 'piece', { x: v.x, y: v.y, z: v.z, angle: a, echelle: v.taille, couleur: v.couleur, q, genre: s.nature, dim: [s.base[3], s.base[4], s.base[5]] }); s.d.edition.corriger([[v.x, v.z]], 'pieces') }
    else if (s.genre === 'monument') { corrige(`monument:${s.nom}`, 'monument', { q, angle: a }); monuments.edition.appliquer(listeCorrections()) }
    else if (s.genre === 'bat') { corrige(`bat:${s.d.edition.secteur}:${s.n}`, 'batiment', { q, angle: a }); s.d.edition.corriger([]) }
    else if (s.genre === 'route') { corrige(`route:${s.d.edition.secteur}:${s.index}`, 'route', { q, angle: a }); s.d.edition.corriger([]) }
    changed()
  }
  function appliquerGizmo() {
    const v = vue(sel)
    if (!v) return
    if (mode === 'rotate' && sel && peutPencher(sel)) { const q = cible.quaternion; appliquerQ(sel, [q.x, q.y, q.z, q.w], v); return }
    modifier(sel, mode === 'rotate' ? { angle: 2 * Math.atan2(cible.quaternion.y, cible.quaternion.w) } : { x: cible.position.x, z: cible.position.z, ...(enHauteur(v.type) ? { y: cible.position.y } : {}) })
  }
  const brancher = (g: TransformControls, m: 'translate' | 'rotate') => g.addEventListener('dragging-changed', (e) => {
    const autre = g === gizmo ? anneaux : gizmo // un seul des deux à la fois
    if ((e as unknown as { value: boolean }).value) { autre.enabled = false; mode = m; before(); geste = { moved: false }; return }
    autre.enabled = true
    const t = geste; geste = null
    if (!t?.moved) { passe.pop(); return }
    appliquerGizmo()
  })
  brancher(gizmo, 'translate'); brancher(anneaux, 'rotate')
  // objets à vous et constructions : suivent le gizmo en direct ; le reste saute au relâchement (reconstruction trop lourde)
  for (const g of [gizmo, anneaux]) g.addEventListener('objectChange', () => { if (!geste) return; geste.moved = true; if (sel?.genre === 'mien' || (sel?.genre === 'cons' && !solChoisi())) appliquerGizmo() })
  const solChoisi = () => { const id = sel?.genre === 'cons' ? sel.id : -1; return constructions().find((q) => q.id === id && q.type === 'sol') }
  const rayonPoignee = (x: number, y: number, z: number) => Math.max(0.6, camera.position.distanceTo(new THREE.Vector3(x, y, z)) * 0.03)
  function poigneeEn(g: { x: number; z: number }) {
    const c = solChoisi()
    if (!c) return null
    const n = c.pts.length
    for (let i = 0; i < n; i++) { const p = c.pts[i]!; if (Math.hypot(p[0]! - g.x, p[2]! - g.z) < rayonPoignee(p[0]!, p[1]!, p[2]!)) return { c, i, milieu: false } }
    for (let i = 0; i < (c.largeur > 0 ? n - 1 : n); i++) {
      const p = c.pts[i]!, q = c.pts[(i + 1) % n]!
      if (Math.hypot((p[0]! + q[0]!) / 2 - g.x, (p[2]! + q[2]!) / 2 - g.z) < rayonPoignee(p[0]!, p[1]!, p[2]!) * 0.7) return { c, i, milieu: true }
    }
    return null
  }

  // ---- dessin de VOS objets (ceux du jeu sont redessinés par leur secteur)
  function draw() {
    if (group) { group.traverse((o) => { if (o instanceof THREE.InstancedMesh) o.dispose(); else if (o.userData.cons !== undefined) (o as THREE.Mesh).geometry.dispose() }); scene.remove(group) }
    group = new THREE.Group()
    const at = (o: MonObjet) => ({ x: o.x, y: groundAt(o.x, o.z), z: o.z })
    const list = objets()
    group.add(materials.nature.build(
      list.filter((o) => !o.q && o.type === 'arbre').map((o) => ({ ...at(o), size: o.taille, kind: o.variante, turn: o.angle })),
      list.filter((o) => !o.q && o.type !== 'arbre' && o.type !== 'voiture' && o.type !== 'lampadaire').map((o) => ({ ...at(o), angle: o.angle, kind: o.type as 'haie' | 'jardiniere' | 'banc' | 'poubelle' })),
      list.filter((o) => !o.q && o.type === 'voiture').map((o) => ({ ...at(o), angle: o.angle, color: o.couleur })),
      true))
    for (const mesh of materials.lights.build(list.filter((o) => !o.q && o.type === 'lampadaire').map((o) => ({ ...at(o), angle: o.angle, real: false })), false)) group.add(mesh)
    group.add(batirInclines(inclines(), materials))
    group.add(batir(constructions(), (n) => monuments.edition.matieres[n], (n) => materials.near.get(n)))
    scene.add(group)
    showSelection()
    refresh()
  }

  // ---- enregistrement automatique
  let timer = 0, message = 'Aucun changement'
  function save() {
    message = 'Enregistrement…'; refresh()
    clearTimeout(timer)
    timer = window.setTimeout(async () => {
      localStorage.setItem('mes-objets-secours', etat())
      message = await enregistrer() ? `Enregistré (${objets().length} à vous, ${listeCorrections().length} corrections du jeu)` : 'ÉCHEC de l\'enregistrement (copie gardée dans le navigateur)'
      refresh()
    }, 500)
  }
  // à appeler avant chaque changement : mémorise l'état pour Ctrl+Z
  const before = () => { passe.push(etat()); if (passe.length > 200) passe.shift(); futur.length = 0 }
  const changed = () => { draw(); save() }
  const toutRedessiner = () => { districts().forEach((d) => d.edition.corriger(null)); monuments.edition.appliquer(listeCorrections()) }
  const rejouer = (from: string[], to: string[]) => {
    const s = from.pop()
    if (s === undefined) return
    to.push(etat()); restaurer(s)
    sel = null
    toutRedessiner()
    changed()
  }

  // ---- modifications : même geste pour tous les types
  function corrige(cle: string, type: Correction['type'], patch: Partial<Correction>) {
    const liste = listeCorrections()
    let c = liste.find((q) => q.cle === cle)
    if (!c) liste.push(c = { cle, type })
    Object.assign(c, patch)
    return c
  }
  function modifier(s: Sel | null, p: Patch) {
    const v = vue(s)
    if (!s || !v) return
    if (s.genre === 'mien') {
      const o = objets().find((q) => q.id === s.id)!
      if (o.q && p.angle !== undefined) o.q = yaw(o.q, p.angle - o.angle)
      Object.assign(o, p)
      if (o.q && (p.x !== undefined || p.z !== undefined)) o.y = groundAt(o.x, o.z)
    }
    else if (s.genre === 'jeu') {
      const e = entree(s)!
      const patch: Partial<Correction> = { x: v.x, z: v.z, angle: v.angle, ...p }
      if (e.type === 'arbre') { patch.taille = p.taille ?? v.taille; patch.variante = p.variante ?? v.variante }
      if (e.type === 'voiture') patch.couleur = p.couleur ?? v.couleur
      const cq = correctionDe(s.cle)?.q
      if (cq) { patch.q = p.angle !== undefined ? yaw(cq, p.angle - v.angle) : cq; patch.y = groundAt(patch.x!, patch.z!) }
      corrige(s.cle, e.type, patch)
      s.d.edition.corriger([[v.x, v.z], [patch.x!, patch.z!]])
    } else if (s.genre === 'piece') {
      const cq = correctionDe(s.cle)?.q
      const c = corrige(s.cle, 'piece', { ...(cq && p.angle !== undefined ? { q: yaw(cq, p.angle - v.angle) } : {}), x: p.x ?? v.x, y: p.y ?? v.y, z: p.z ?? v.z, angle: p.angle ?? v.angle, echelle: p.taille ?? v.taille, couleur: p.couleur ?? v.couleur })
      s.d.edition.corriger([[v.x, v.z], [c.x!, c.z!]], 'pieces')
    } else if (s.genre === 'enseigne') {
      corrige(s.cle, 'enseigne', { x: p.x ?? v.x, y: p.y ?? v.y, z: p.z ?? v.z, angle: p.angle ?? v.angle })
      s.d.edition.corriger([], 'enseignes')
    } else if (s.genre === 'bat' || s.genre === 'route') {
      const cle = s.genre === 'bat' ? `bat:${s.d.edition.secteur}:${s.n}` : `route:${s.d.edition.secteur}:${s.index}`, c0 = correctionDe(cle)
      corrige(cle, s.genre === 'bat' ? 'batiment' : 'route', { x: (c0?.x ?? 0) + (p.x ?? v.x) - v.x, z: (c0?.z ?? 0) + (p.z ?? v.z) - v.z, y: (c0?.y ?? 0) + (p.y ?? v.y) - v.y, angle: p.angle ?? v.angle, ...(c0?.q && p.angle !== undefined ? { q: yaw(c0.q, p.angle - v.angle) } : {}) })
      s.d.edition.corriger([])
    } else if (s.genre === 'mur') {
      const c0 = correctionDe(`mur:${s.index}`)
      corrige(`mur:${s.index}`, 'mur', { x: (c0?.x ?? 0) + (p.x ?? v.x) - v.x, z: (c0?.z ?? 0) + (p.z ?? v.z) - v.z, y: p.y !== undefined ? p.y - monuments.edition.murs[s.index]![5]! : c0?.y ?? 0, angle: p.angle ?? c0?.angle ?? 0 })
      monuments.edition.appliquer(listeCorrections())
    } else if (s.genre === 'cons') {
      const c = constructions().find((q) => q.id === s.id)!, dx = (p.x ?? v.x) - v.x, dy = (p.y ?? v.y) - v.y, dz = (p.z ?? v.z) - v.z
      c.x += dx; c.y += dy; c.z += dz
      if (p.angle !== undefined) {
        // molette : tourne autour de la verticale, en gardant l'inclinaison déjà donnée
        if (c.q) { const r = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), p.angle - c.angle).multiply(new THREE.Quaternion(...(c.q as [number, number, number, number]))); c.q = [r.x, r.y, r.z, r.w] }
        c.angle = p.angle
      }
      c.pts = c.pts.map((q) => [q[0]! + dx, q[1]! + dy, q[2]! + dz])
    } else if (s.genre === 'monument') {
      const c0 = correctionDe(`monument:${s.nom}`)
      corrige(`monument:${s.nom}`, 'monument', { x: (c0?.x ?? 0) + (p.x ?? v.x) - v.x, z: (c0?.z ?? 0) + (p.z ?? v.z) - v.z, angle: p.angle ?? v.angle, echelle: p.taille ?? v.taille, ...(c0?.q && p.angle !== undefined ? { q: yaw(c0.q, p.angle - v.angle) } : {}) })
      monuments.edition.appliquer(listeCorrections())
    }
    changed()
  }
  function retirer(s: Sel | null) {
    const v = vue(s)
    if (!s || !v) return
    before()
    if (s.genre === 'mien') remplacer(objets().filter((q) => q.id !== s.id))
    else if (s.genre === 'jeu') { corrige(s.cle, entree(s)!.type, { supprime: true }); s.d.edition.corriger([[v.x, v.z]]) }
    else if (s.genre === 'piece') { corrige(s.cle, 'piece', { supprime: true }); s.d.edition.corriger([[v.x, v.z]], 'pieces') }
    else if (s.genre === 'enseigne') { corrige(s.cle, 'enseigne', { supprime: true }); s.d.edition.corriger([], 'enseignes') }
    else if (s.genre === 'route') { corrige(`route:${s.d.edition.secteur}:${s.index}`, 'route', { supprime: true }); s.d.edition.corriger([]) }
    else if (s.genre === 'monument') { corrige(`monument:${s.nom}`, 'monument', { supprime: true }); monuments.edition.appliquer(listeCorrections()) }
    else if (s.genre === 'mur') { corrige(`mur:${s.index}`, 'mur', { supprime: true }); monuments.edition.appliquer(listeCorrections()) }
    else if (s.genre === 'cons') remplacerConstructions(constructions().filter((q) => q.id !== s.id))
    else { corrige(`bat:${s.d.edition.secteur}:${s.n}`, 'batiment', { supprime: true }); s.d.edition.corriger([]) }
    sel = null; changed()
  }
  // copie l'élément choisi à côté de lui (un mur du rempart devient un bloc de même taille, posé dans son prolongement) et choisit la copie
  const dupliquable = (v: Vue | null) => !!v && (v.type === 'mur' || v.type === 'construction' || (types as string[]).includes(v.type))
  function dupliquer(s: Sel | null) {
    const v = vue(s)
    if (!s || !v || !dupliquable(v)) return
    before()
    const id = (liste: Array<{ id: number }>) => Math.max(0, ...liste.map((q) => q.id)) + 1
    if (s.genre === 'mur') {
      const w = monuments.edition.murs[s.index]!, L = Math.hypot(w[2]! - w[0]!, w[3]! - w[1]!), a = Math.atan2(-(w[3]! - w[1]!), w[2]! - w[0]!), haut = v.y - w[4]! > 2
      const c: Construction = { id: id(constructions()), type: 'bloc', x: v.x + Math.cos(a) * L, y: w[4]! - 1.5, z: v.z - Math.sin(a) * L, angle: a, l: L, h: v.y - w[4]! + 1.5, e: haut ? 1.8 : 0.6, r: 0, largeur: 0, matiere: 'rempart', pts: [] }
      remplacerConstructions([...constructions(), c]); sel = { genre: 'cons', id: c.id }
    } else if (s.genre === 'cons') {
      const o = constructions().find((q) => q.id === s.id)!, pas = o.type === 'bloc' ? o.l : o.type === 'tour' ? o.r * 2 : 2
      const dx = Math.cos(o.angle) * pas, dz = -Math.sin(o.angle) * pas
      const c: Construction = { ...o, id: id(constructions()), x: o.x + dx, z: o.z + dz, pts: o.pts.map((q) => [q[0]! + 2, q[1]!, q[2]! + 2]) }
      remplacerConstructions([...constructions(), c]); sel = { genre: 'cons', id: c.id }
    } else {
      const o: MonObjet = { id: id(objets()), type: v.type as Type, x: v.x + 2, z: v.z, angle: v.angle, taille: v.taille, variante: v.variante, couleur: v.couleur }
      remplacer([...objets(), o]); sel = { genre: 'mien', id: o.id }
    }
    changed()
  }
  function reinitialiser(s: Sel | null) {
    const v = vue(s)
    if (!s || !v || !v.modifie) return
    before()
    const cle = s.genre === 'monument' ? `monument:${s.nom}` : s.genre === 'mur' ? `mur:${s.index}` : s.genre === 'bat' ? `bat:${s.d.edition.secteur}:${s.n}` : s.genre === 'route' ? `route:${s.d.edition.secteur}:${s.index}` : 'cle' in s ? s.cle : ''
    remplacerCorrections(listeCorrections().filter((c) => c.cle !== cle))
    if (s.genre === 'jeu') { const e = entree(s)!; s.d.edition.corriger([[v.x, v.z], [e.base.x, e.base.z]]) }
    else if (s.genre === 'piece') s.d.edition.corriger([[v.x, v.z], [s.base[0], s.base[2]]], 'pieces')
    else if (s.genre === 'enseigne') s.d.edition.corriger([], 'enseignes')
    else if (s.genre === 'monument' || s.genre === 'mur') monuments.edition.appliquer(listeCorrections())
    else if (s.genre === 'bat' || s.genre === 'route') s.d.edition.corriger([])
    changed()
  }
  function toutRetablir() {
    before()
    remplacerCorrections([]); sel = null
    toutRedessiner()
    changed()
  }

  // ---- visée : première surface touchée par le rayon de la souris (bâtiment, toit, objet, monument), sinon le relief
  const ray = new THREE.Raycaster()
  const aim = (e: { clientX: number; clientY: number }) => {
    const r = canvas.getBoundingClientRect()
    camera.updateMatrixWorld()
    ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera)
    return ray.ray
  }
  function terrain(e: { clientX: number; clientY: number }) {
    const { origin: o, direction: d } = aim(e)
    if (d.y > -0.01) return null
    let h = o.y - 30, x = 0, z = 0
    for (let i = 0; i < 8; i++) { const t = (h - o.y) / d.y; x = o.x + d.x * t; z = o.z + d.z * t; h = groundAt(x, z) }
    return Math.hypot(x - o.x, z - o.z) < 1500 ? { x, z } : null
  }
  // point visé pendant un glissé : sur le plan horizontal de la pièce ou de l'enseigne (qui sont en l'air), sinon sur le relief
  function pointDe(e: { clientX: number; clientY: number }, v: Vue | null) {
    if (v && (v.type === 'piece' || v.type === 'enseigne')) {
      const r = aim(e).intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -v.y), new THREE.Vector3())
      return r ? { x: r.x, z: r.z } : null
    }
    return terrain(e)
  }
  const visibles = (o: THREE.Object3D, out: THREE.Object3D[]) => { if (!o.visible) return; if ((o as THREE.Mesh).isMesh) out.push(o); o.children.forEach((c) => visibles(c, out)) }
  function surface(e: { clientX: number; clientY: number }) {
    const { direction } = aim(e)
    const list: THREE.Object3D[] = []
    districts().forEach((d) => visibles(d.root, list))
    visibles(monuments.root, list)
    if (group) visibles(group, list)
    const hit = ray.intersectObjects(list, false).find((h) => h.distance > 0.5)
    return hit ? { ax: hit.point.x, ay: hit.point.y, az: hit.point.z, x: hit.point.x + direction.x * 0.25, z: hit.point.z + direction.z * 0.25, objet: hit.object } : null
  }
  const monumentDe = (o: THREE.Object3D) => { let p: THREE.Object3D | null = o; while (p && p.parent !== monuments.root) p = p.parent; return p && p.name ? p.name : null }
  // objets (à vous ou du jeu) autour d'un point au sol
  function objetEn(x: number, z: number): Sel | null {
    const trouves: Array<{ s: Sel; d: number }> = []
    for (const o of objets()) { const d = Math.hypot(o.x - x, o.z - z); if (d < radius(o.type, o.taille)) trouves.push({ s: { genre: 'mien', id: o.id }, d }) }
    for (const d of districts()) for (const e of d.edition.registre) {
      const it = e.item as It, dist = Math.hypot(it.x - x, it.z - z)
      if (dist < radius(e.type, it.size ?? 1) && !d.edition.absent(it)) trouves.push({ s: { genre: 'jeu', cle: e.cle, d }, d: dist })
    }
    return trouves.length ? trouves.sort((a, b) => a.d - b.d)[0]!.s : null
  }
  // bâtiment contenant ce point, ou à moins de 40 cm (les pièces d'une façade sont posées sur le mur)
  function batimentProche(x: number, z: number): Sel | null {
    for (const [dx, dz] of [[0, 0], [0.4, 0], [-0.4, 0], [0, 0.4], [0, -0.4], [0.3, 0.3], [-0.3, 0.3], [0.3, -0.3], [-0.3, -0.3]] as const)
      for (const d of districts()) { const n = d.edition.batimentEn(x + dx, z + dz); if (n >= 0) return { genre: 'bat', d, n } }
    return null
  }
  // ce que l'on a touché, du plus précis au plus général : monument, pièce, enseigne, objet, bâtiment, voie (Alt : le bâtiment d'abord)
  function choisir(s: NonNullable<ReturnType<typeof surface>>, alt = false): Sel | null {
    const inc = s.objet.userData.incl
    if (typeof inc === 'string') {
      if (inc.startsWith('mien:')) return { genre: 'mien', id: Number(inc.slice(5)) }
      const c = correctionDe(inc)
      if (inc.startsWith('piece:') && c?.dim) { const d = districts().find((q) => q.edition.secteur === inc.split(':')[1]); if (d) return { genre: 'piece', cle: inc, d, base: [c.x!, c.y!, c.z!, c.dim[0]!, c.dim[1]!, c.dim[2]!, c.angle ?? 0, c.couleur ?? '#ffffff'] as Box, nature: c.genre ?? 'boxes' } }
      const d = districts().find((q) => q.edition.registre.some((r) => r.cle === inc))
      if (d) return { genre: 'jeu', cle: inc, d }
    }
    const secteur = s.objet.userData.secteur
    if (typeof secteur === 'string') {
      const d = districts().find((q) => q.edition.secteur === secteur)
      if (d && typeof s.objet.userData.bat === 'number') return { genre: 'bat', d, n: s.objet.userData.bat }
      if (d && typeof s.objet.userData.route === 'number') return { genre: 'route', d, index: s.objet.userData.route }
    }
    const idc = s.objet.userData.cons
    if (typeof idc === 'number') return { genre: 'cons', id: idc }
    const nom = monumentDe(s.objet)
    if (nom === 'remparts' && !alt) {
      // le morceau de mur le plus proche (à moins de 2,5 m), sinon le rempart entier
      let best = -1, dMin = 2.5
      monuments.edition.murs.forEach((w, i) => {
        const c = correctionDe(`mur:${i}`)
        if (c?.supprime) return
        const ax = w[0]! + (c?.x ?? 0), az = w[1]! + (c?.z ?? 0), dx = w[2]! - w[0]!, dz = w[3]! - w[1]!, l2 = dx * dx + dz * dz || 1
        const t = Math.max(0, Math.min(1, ((s.ax - ax) * dx + (s.az - az) * dz) / l2)), d = Math.hypot(s.ax - ax - dx * t, s.az - az - dz * t)
        if (d < dMin) { dMin = d; best = i }
      })
      if (best >= 0) return { genre: 'mur', index: best }
    }
    if (nom) return { genre: 'monument', nom }
    if (alt) { const b = batimentProche(s.ax, s.az); if (b) return b }
    let meilleure: { sel: Sel; vol: number } | null = null
    for (const d of districts()) {
      const p = d.edition.pieceEn(s.ax, s.ay, s.az)
      if (p && (!meilleure || p.vol < meilleure.vol)) meilleure = { sel: { genre: 'piece', cle: p.cle, d, base: p.base, nature: p.genre }, vol: p.vol }
    }
    if (meilleure) return meilleure.sel
    for (const d of districts()) { const e = d.edition.enseigneEn(s.ax, s.ay, s.az); if (e) return { genre: 'enseigne', cle: e.cle, d } }
    const objet = objetEn(s.ax, s.az)
    if (objet) return objet
    for (const d of districts()) { const n = d.edition.batimentEn(s.x, s.z); if (n >= 0) return { genre: 'bat', d, n } }
    if (Math.abs(s.ay - groundAt(s.ax, s.az)) < 1) for (const d of districts()) { const r = d.edition.routeEn(s.ax, s.az); if (r) return { genre: 'route', d, index: r.index } }
    return null
  }

  let drag: { moved: boolean; pos: { x: number; z: number } | null; decal: { x: number; z: number } } | null = null
  canvas.addEventListener('contextmenu', (e) => e.preventDefault())
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return
    if (gizmo.axis || anneaux.axis) return // une flèche ou l'anneau est saisi : le gizmo s'en occupe
    const g = terrain(e)
    let choisi: Sel | null = null
    if (armedCons) {
      if (!g) return
      if (armedCons.endsWith('-plat')) {
        // surface plate au départ : un carré de 10 m (ou une bande droite de 12 m) à l'altitude la plus haute du terrain dessous, à déformer ensuite
        const zone = armedCons === 'sol-zone-plat', plan = zone ? [[-5, -5], [5, -5], [5, 5], [-5, 5]] : [[-6, 0], [6, 0]]
        const y = Math.max(...plan.map(([dx, dz]) => groundAt(g.x + dx!, g.z + dz!)))
        before()
        const c: Construction = { id: Math.max(0, ...constructions().map((q) => q.id)) + 1, type: 'sol', x: g.x, y, z: g.z, angle: 0, l: 0, h: 0, e: 0, r: 0, largeur: zone ? 0 : largeurNouv, matiere: matSol, pts: plan.map(([dx, dz]) => [g.x + dx!, y, g.z + dz!]) }
        remplacerConstructions([...constructions(), c]); sel = { genre: 'cons', id: c.id }; armedCons = null; changed()
        return
      }
      if (armedCons.startsWith('sol')) { trace = [[g.x, groundAt(g.x, g.z), g.z]]; return }
      const p = PIECES[armedCons]!
      before()
      const c: Construction = { id: Math.max(0, ...constructions().map((q) => q.id)) + 1, type: p.type, x: g.x, y: groundAt(g.x, g.z), z: g.z, angle: defaut, l: p.l, h: p.h, e: p.e, r: p.r, largeur: 0, matiere: p.matiere, pts: [] }
      remplacerConstructions([...constructions(), c]); sel = { genre: 'cons', id: c.id }; changed()
      return
    }
    const ph = !armed && g ? poigneeEn(g) : null
    if (ph) {
      before()
      if (e.altKey && !ph.milieu) {
        if (ph.c.pts.length > (ph.c.largeur > 0 ? 2 : 3)) { ph.c.pts.splice(ph.i, 1); changed() }
        return
      }
      if (ph.milieu) {
        const p = ph.c.pts[ph.i]!, q = ph.c.pts[(ph.i + 1) % ph.c.pts.length]!
        ph.c.pts.splice(ph.i + 1, 0, [(p[0]! + q[0]!) / 2, p[1]!, (p[2]! + q[2]!) / 2]); ph.i++
        draw()
      }
      poignee = { id: ph.c.id, i: ph.i }
      return
    }
    if (armed) {
      if (!g) return
      choisi = objetEn(g.x, g.z)
      if (!choisi) {
        before()
        const o: MonObjet = { id: Math.max(0, ...objets().map((q) => q.id)) + 1, type: armed, x: g.x, z: g.z, angle: armed === 'arbre' ? Math.random() * 6.28 : defaut, taille: 1, variante: Math.floor(Math.random() * 3), couleur }
        remplacer([...objets(), o]); sel = { genre: 'mien', id: o.id }; armed = null; changed() // désarmé : le prochain clic choisit au lieu de poser un autre objet
        return
      }
    } else {
      const s = surface(e)
      choisi = s ? choisir(s, e.altKey) : g ? objetEn(g.x, g.z) : null
    }
    sel = choisi
    const v0 = vue(choisi)
    if (v0?.deplacable) {
      // l'élément garde son écart avec le curseur : il ne saute pas sous la souris
      const p0 = pointDe(e, v0)
      before(); drag = { moved: false, pos: null, decal: p0 ? { x: v0.x - p0.x, z: v0.z - p0.z } : { x: 0, z: 0 } }
    }
    showSelection(); refresh()
  })
  addEventListener('pointermove', (e) => {
    if (e.target !== canvas) return
    const t = terrain(e)
    if (t && !(e.buttons & 2)) setMarker(cursor, t.x, t.z, armed ? 1 : 0.6); else cursor.visible = false
    if (poignee && (e.buttons & 1)) {
      const c = constructions().find((q) => q.id === poignee!.id)
      if (c && t) { c.pts[poignee.i] = [t.x, c.pts[poignee.i]![1]!, t.z]; draw() }
      return
    }
    if (trace && (e.buttons & 1)) {
      const l = trace.at(-1)!
      if (t && Math.hypot(t.x - l[0]!, t.z - l[2]!) >= 0.8) {
        trace.push([t.x, groundAt(t.x, t.z), t.z])
        outline?.removeFromParent()
        outline = new THREE.Line(new THREE.BufferGeometry().setFromPoints(trace.map((q) => new THREE.Vector3(q[0]!, q[1]! + 0.4, q[2]!))), lineMat())
        outline.renderOrder = 999; scene.add(outline)
      }
      return
    }
    if (!drag || !(e.buttons & 1) || !sel) return
    const q = pointDe(e, vue(sel))
    if (!q) return
    const p = { x: q.x + drag.decal.x, z: q.z + drag.decal.z }
    drag.moved = true; drag.pos = p
    if (sel.genre === 'mien') { const o = objets().find((q) => q.id === (sel as { id: number }).id); if (o) { o.x = p.x; o.z = p.z; draw() } }
    else setMarker(chosen, p.x, p.z, 1.2) // le reste saute à l'endroit voulu au relâchement
  })
  addEventListener('pointerup', () => {
    if (poignee) { poignee = null; save(); return }
    if (trace) {
      const pts = trace, zone = armedCons === 'sol-zone'
      trace = null
      if (pts.length >= (zone ? 3 : 2)) {
        before()
        const y = Math.max(...pts.map((q) => q[1]!)) // à plat : l'altitude la plus haute du tracé
        const c: Construction = { id: Math.max(0, ...constructions().map((q) => q.id)) + 1, type: 'sol', x: pts[0]![0]!, y: pts[0]![1]!, z: pts[0]![2]!, angle: 0, l: 0, h: 0, e: 0, r: 0, largeur: zone ? 0 : largeurNouv, matiere: matSol, pts: pts.map((q) => [q[0]!, y, q[2]!]) }
        remplacerConstructions([...constructions(), c]); sel = { genre: 'cons', id: c.id }; armedCons = null; changed()
      } else showSelection()
      return
    }
    if (!drag) return
    const d = drag; drag = null
    if (!d.moved) { passe.pop(); return } // simple clic : rien à annuler
    if (sel && sel.genre !== 'mien' && d.pos) modifier(sel, { x: d.pos.x, z: d.pos.z }); else save()
  })
  canvas.addEventListener('wheel', (e) => {
    e.preventDefault()
    const v = vue(sel)
    if (!v || !v.deplacable) { if (!sel) defaut += Math.sign(e.deltaY) * 0.2; return }
    before()
    if (e.shiftKey && v.type === 'arbre') modifier(sel, { taille: Math.max(0.5, Math.min(2.2, v.taille - Math.sign(e.deltaY) * 0.1)) })
    else if (e.shiftKey && (v.type === 'piece' || v.type === 'monument')) modifier(sel, { taille: Math.max(0.1, Math.min(5, v.taille - Math.sign(e.deltaY) * (v.type === 'piece' ? 0.1 : 0.05))) })
    else modifier(sel, { angle: v.angle + Math.sign(e.deltaY) * 0.15 })
  }, { passive: false })

  // petits décalages au clavier : flèches (par rapport à la vue), Page haut / Page bas (hauteur) ; Maj = 50 cm au lieu de 10 cm
  function pousser(code: string, grand: boolean) {
    const v = vue(sel)
    if (!v?.deplacable) return
    const pas = grand ? 0.5 : 0.1, dir = camera.getWorldDirection(new THREE.Vector3())
    dir.y = 0
    if (dir.lengthSq() < 1e-4) dir.set(0, 0, -1)
    dir.normalize()
    const droite = new THREE.Vector3(-dir.z, 0, dir.x), p: Patch = {}
    if (code === 'ArrowUp') { p.x = v.x + dir.x * pas; p.z = v.z + dir.z * pas }
    else if (code === 'ArrowDown') { p.x = v.x - dir.x * pas; p.z = v.z - dir.z * pas }
    else if (code === 'ArrowRight') { p.x = v.x + droite.x * pas; p.z = v.z + droite.z * pas }
    else if (code === 'ArrowLeft') { p.x = v.x - droite.x * pas; p.z = v.z - droite.z * pas }
    else if (code === 'PageUp') p.y = v.y + pas
    else p.y = v.y - pas
    before(); modifier(sel, p)
  }
  addEventListener('keydown', (e) => {
    if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return
    const v = vue(sel), k = e.key.toLowerCase()
    if ((e.ctrlKey || e.metaKey) && k === 'z' && !e.shiftKey) { e.preventDefault(); rejouer(passe, futur) }
    else if ((e.ctrlKey || e.metaKey) && (k === 'y' || (k === 'z' && e.shiftKey))) { e.preventDefault(); rejouer(futur, passe) }
    else if ((e.code === 'Delete' || e.code === 'Backspace') && v) { e.preventDefault(); retirer(sel) }
    else if (e.code === 'Escape') { armed = null; armedCons = null; trace = null; poignee = null; sel = null; showSelection(); refresh() }
    else if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'PageUp', 'PageDown'].includes(e.code) && v) { e.preventDefault(); pousser(e.code, e.shiftKey) }
    else if (e.code === 'KeyC' && !e.ctrlKey) {
      couleur = PEINTURES[(PEINTURES.indexOf(couleur) + 1) % PEINTURES.length]!
      if (v && (v.type === 'voiture' || v.type === 'piece')) { before(); modifier(sel, { couleur }) } else refresh()
    } else if (e.code === 'KeyK' && v?.type === 'arbre') { before(); modifier(sel, { variante: (v.variante + 1) % 3 }) }
  })

  // ---- panneau
  const panel = document.createElement('div')
  panel.style.cssText = 'position:fixed;left:12px;top:12px;width:260px;padding:12px;border-radius:10px;background:rgba(10,25,35,.88);color:#fff;font:13px/1.45 system-ui,sans-serif;z-index:20;max-height:calc(100vh - 24px);overflow:auto'
  document.body.append(panel)
  function refresh() {
    const v = vue(sel), nb = listeCorrections().length
    const btn = (label: string, on: boolean, id: string) => `<button data-a="${id}" style="padding:6px 8px;margin:2px;border:0;border-radius:6px;font-size:13px;cursor:pointer;background:${on ? '#FFD34D' : '#2c4150'};color:${on ? '#111' : '#fff'}">${label}</button>`
    const info = !v ? 'Rien de sélectionné. Cliquez sur n\'importe quoi : arbre, banc, fenêtre, clôture, enseigne, voiture, bâtiment, rue, monument…'
      : `<b>${v.nom}</b> · ${v.origine}${v.modifie ? ' · <i>modifié</i>' : ''}`
        + (v.type === 'batiment' ? '<br>Se déplace et pivote avec les flèches et anneaux. Ses murs gardent leurs collisions d\'origine.' : v.type === 'route' ? `<br>${v.detail}<br>Se déplace et pivote avec les flèches et anneaux. Sa praticabilité d\'origine reste.` : `<br>x ${v.x.toFixed(1)} · z ${v.z.toFixed(1)}${v.type === 'piece' || v.type === 'enseigne' || v.type === 'monument' || v.type === 'mur' || v.type === 'construction' ? ` · h ${v.y.toFixed(1)}` : ''}${v.type === 'arbre' ? ` · taille ${v.taille.toFixed(1)}` : v.type === 'piece' || v.type === 'monument' ? ` · échelle ${v.taille.toFixed(2)}` : ''}${v.detail ? `<br>${v.detail}` : ''}`)
    const supprimer = !v ? '' : v.type === 'mur' ? 'Supprimer ce morceau de mur' : v.type === 'batiment' ? 'Masquer le bâtiment' : v.type === 'route' ? 'Masquer la voie' : v.type === 'monument' ? 'Masquer le monument' : 'Supprimer'
    const cons = sel?.genre === 'cons' ? constructions().find((q) => q.id === (sel as { id: number }).id) : undefined
    const opts = (liste: Record<string, string>, choix: string) => Object.entries(liste).map(([k, n]) => `<option value="${k}"${k === choix ? ' selected' : ''}>${n}</option>`).join('')
    const champ = (nom: string, f: string, val: number) => `<label style="display:block;margin:3px 0">${nom} <input data-f="${f}" type="number" step="0.1" min="0" value="${val}" style="width:70px;font-size:13px"></label>`
    const saisie = 'font-size:13px;max-width:150px'
    const posables = Object.entries(PIECES).map(([k, p]) => btn(p.nom, armedCons === k, `p:${k}`)).join('')
    const sorte = armedCons ? (armedCons.startsWith('sol') ? 'Sol à main levée : glissez sur le sol' : `Pièce armée : <b>${PIECES[armedCons]!.nom}</b> (un clic la pose)`) : ''
    const remparts = `<div style="margin:6px 0">Rempart de Boulogne : ${monuments.edition.murs.length} morceaux de mur. Cliquez sur un mur pour le choisir : glisser ou flèches pour le déplacer, Page haut/bas pour le monter ou le descendre, Suppr pour le retirer.</div>`
      + (sel?.genre === 'mur' ? btn('Choisir tout le rempart', false, 'rempart') : '')
      + `<div style="margin:8px 0 2px"><b>Pièces de rempart à poser</b> (mêmes mesures que le jeu) :</div>${posables}`
      + `<div style="margin:6px 0;color:#bcd">${sorte || 'Choisissez une pièce, puis cliquez sur le terrain. Échap pour arrêter. Pour le sol, voyez l\'onglet Sol.'}</div>`
      + (cons && cons.type !== 'sol' ? `<div style="margin:6px 0;padding:6px;border-radius:6px;background:#17303f"><b>Réglages de la pièce choisie</b>${cons.type === 'bloc' ? champ('Longueur (m)', 'l', cons.l) + champ('Hauteur (m)', 'h', cons.h) + champ('Épaisseur (m)', 'e', cons.e) : champ('Rayon (m)', 'r', cons.r) + champ('Hauteur (m)', 'h', cons.h)}<div>Matière <select data-f="matiere" style="${saisie}">${opts(MATIERES_MUR, cons.matiere)}</select></div></div>` : '')
    const solOnglet = `<div style="margin:6px 0">Dessinez un sol à main levée : choisissez la forme, la matière, puis glissez sur le terrain (clic gauche gardé appuyé). Échap pour arrêter.</div>`
      + `<div style="margin:6px 0 2px"><b>Surface plate</b> (un clic la pose, puis vous la déformez) :</div>` + btn('Surface plate', armedCons === 'sol-zone-plat', 's:sol-zone-plat') + btn('Bande plate', armedCons === 'sol-bande-plat', 's:sol-bande-plat')
      + `<div style="margin:6px 0 2px"><b>À main levée</b> (tracé aplati) :</div>` + btn('Bande', armedCons === 'sol-bande', 's:sol-bande') + btn('Zone fermée', armedCons === 'sol-zone', 's:sol-zone')
      + champ('Largeur de la bande (m)', 'nouv-largeur', largeurNouv)
      + `<div style="margin:6px 0 2px"><b>Matière du prochain sol :</b></div>` + Object.entries(MATIERES_SOL).map(([k, n]) => btn(n, matSol === k, `m:${k}`)).join('')
      + `<div style="margin:6px 0;color:#bcd">${sorte || 'Rien d\'armé : choisissez Bande ou Zone fermée.'}</div>`
      + (cons?.type === 'sol' ? `<div style="margin:6px 0;color:#bcd">Points jaunes : glisser pour déformer. Points verts : cliquer pour ajouter un point. Alt + clic sur un point jaune : le retirer. Page haut/bas : monter ou descendre tout le sol.</div><div style="margin:6px 0;padding:6px;border-radius:6px;background:#17303f"><b>Réglages du sol choisi</b>${champ('Largeur (m, 0 = zone)', 'largeur', cons.largeur)}<div>Matière <select data-f="matiere" style="${saisie}">${opts(MATIERES_SOL, cons.matiere)}</select></div></div>` : '')
    const objetsOnglet = `<div style="margin:6px 0 2px">Poser un objet neuf :</div>` + types.map((t) => btn(NOMS[t], armed === t, `t:${t}`)).join('')
      + `<div style="margin:8px 0 2px">${armed ? `Armé : <b>${NOMS[armed]}</b> (Échap pour arrêter)` : 'Rien d\'armé : un clic choisit ce qui est dessiné.'}</div>`
    const outils = `<div style="margin:6px 0 2px">Outils sur l'élément choisi :</div>${btn('Flèches', flechesOn, 'o:fleches')}${btn('Anneaux', anneauxOn, 'o:anneaux')}${btn('Plus petits', false, 'o:moins')}${btn('Plus grands', false, 'o:plus')}`
    panel.innerHTML = `<b style="font-size:14px">ÉDITEUR</b> ${btn('Objets', onglet === 'objets', 'tab:objets')}${btn('Remparts', onglet === 'remparts', 'tab:remparts')}${btn('Sol', onglet === 'sol', 'tab:sol')}`
      + outils + (onglet === 'objets' ? objetsOnglet : onglet === 'sol' ? solOnglet : remparts)
      + `<div style="min-height:44px;margin:4px 0;padding:6px;border-radius:6px;background:#17303f">${info}</div>`
      + (v ? btn(supprimer, false, 'del') : '') + (dupliquable(v) ? btn('Dupliquer', false, 'dup') : '') + (v?.modifie ? btn('Remettre l\'original', false, 'reset') : '') + (v && v.type !== 'batiment' && v.type !== 'monument' && v.type !== 'route' && v.type !== 'mur' && v.type !== 'construction' && batimentProche(v.x, v.z) ? btn('Choisir le bâtiment', false, 'bat') : '')
      + btn('Annuler', false, 'undo') + btn('Rétablir', false, 'redo')
      + (nb ? `<div style="margin-top:6px">${btn(`Tout remettre (${nb} corrections)`, false, 'tout')}</div>` : '')
      + `<div style="margin-top:8px;color:#bcd">${message}</div>`
      + `<div style="margin-top:8px;font-size:12px;color:#9ab">Clic gauche : choisir, poser, glisser pour déplacer. Flèches colorées : déplacer sur un axe ; anneaux : tourner (cliquez sur le trait de l'anneau). Alt + clic : le bâtiment entier.<br>Clic droit + glisser : tourner la vue.<br>Molette : tourner · Maj+molette : taille.<br>Flèches : décaler de 10 cm (Maj : 50 cm) · Page haut/bas : hauteur.<br>Suppr : retirer · Ctrl+Z / Ctrl+Y : annuler, rétablir.<br>C : couleur (voiture, pièce) · K : forme d'arbre.<br>ZQSD voler · R/F monter, descendre.<br>Hors des secteurs proches, rien n'est cliquable : approchez-vous. Le sol (photo aérienne) et la mer ne sont pas modifiables.</div>`
  }
  panel.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).dataset.a
    if (!a) return
    if (a.startsWith('o:')) {
      if (a === 'o:fleches') flechesOn = !flechesOn
      else if (a === 'o:anneaux') anneauxOn = !anneauxOn
      else tailleOutils = Math.max(0.4, Math.min(3, tailleOutils * (a === 'o:plus' ? 1.3 : 1 / 1.3)))
      tailles(); memoriser(); updateGizmo()
    } else if (a.startsWith('tab:')) { onglet = a.slice(4) as typeof onglet; armed = null; armedCons = null; trace = null }
    else if (a.startsWith('t:')) { armed = a.slice(2) as Type; armedCons = null }
    else if (a.startsWith('m:')) { matSol = a.slice(2); const c = sel?.genre === 'cons' ? constructions().find((q) => q.id === (sel as { id: number }).id) : undefined; if (c?.type === 'sol') { before(); c.matiere = matSol; changed() } }
    else if (a.startsWith('p:') || a.startsWith('s:')) { armedCons = a.slice(2); armed = null }
    else if (a === 'rempart') { sel = { genre: 'monument', nom: 'remparts' }; showSelection() }
    else if (a === 'undo') rejouer(passe, futur)
    else if (a === 'redo') rejouer(futur, passe)
    else if (a === 'del') retirer(sel)
    else if (a === 'dup') dupliquer(sel)
    else if (a === 'reset') reinitialiser(sel)
    else if (a === 'bat') { const v = vue(sel); const b = v && batimentProche(v.x, v.z); if (b) { sel = b; showSelection() } }
    else if (a === 'tout') toutRetablir()
    refresh()
  })
  panel.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement | HTMLSelectElement, f = t.dataset.f
    if (!f) return
    if (f === 'nouv-matiere') matSol = t.value
    else if (f === 'nouv-largeur') largeurNouv = Math.max(0.5, Number(t.value) || 4)
    else if (sel?.genre === 'cons') {
      const id = sel.id, c = constructions().find((q) => q.id === id)
      if (!c) return
      before()
      if (f === 'matiere') c.matiere = t.value
      else c[f as 'l' | 'h' | 'e' | 'r' | 'largeur'] = Math.max(f === 'largeur' ? 0 : 0.05, Number(t.value) || 0)
      changed(); return
    }
    refresh()
  })
  // lecture seule, pour les mesures : ce que le rayon touche à ce pixel
  Object.assign(window, { __vise: (x: number, y: number) => { const t = surface({ clientX: x, clientY: y }); return t && { ax: t.ax, ay: t.ay, az: t.az, type: t.objet.type, nom: t.objet.name, monument: monumentDe(t.objet) } } })
  draw()
  return { redraw: draw }
}
