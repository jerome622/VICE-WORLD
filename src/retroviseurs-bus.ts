import * as THREE from 'three'
import { Reflector } from 'three/examples/jsm/objects/Reflector.js'
import { busMirrorFaces } from './car-model'

// Vrais rétroviseurs du bus : une seconde vue du décor, renvoyée par un miroir plat. Coûteux (le décor est dessiné de nouveau pour chaque miroir) :
// actifs seulement dans la vue conducteur, et rafraîchis une image sur deux. Le miroir épouse la glace d'origine du modèle (voir car-model.ts).
const liste: THREE.Object3D[] = []
// orientation de chaque miroir réglable (F3) : degrés, gauche/droite (h) et bas/haut (v), mémorisés
export const NOMS_RETROS = ['gauche', 'droit', 'intérieur'] as const
const CLE = 'boulogne-bus-retros'
export const retros: Record<(typeof NOMS_RETROS)[number], { h: number; v: number }> = { gauche: { h: 0, v: 0 }, droit: { h: 0, v: 0 }, intérieur: { h: 0, v: 0 } }
try { const m = JSON.parse(localStorage.getItem(CLE) ?? 'null'); for (const n of NOMS_RETROS) if (Number.isFinite(m?.[n]?.h) && Number.isFinite(m?.[n]?.v)) retros[n] = { h: m[n].h, v: m[n].v } } catch { /* mémoire illisible : réglage d'origine */ }
const groupes: { nom: (typeof NOMS_RETROS)[number]; groupe: THREE.Group; base: THREE.Quaternion }[] = []
export function appliquerRetros(sauver = true) {
  for (const { nom, groupe, base } of groupes) groupe.quaternion.copy(base).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-retros[nom].v * Math.PI / 180, retros[nom].h * Math.PI / 180, 0)))
  if (sauver) try { localStorage.setItem(CLE, JSON.stringify(retros)) } catch { /* stockage refusé : valable pour cette session */ }
}
export const miroirs = {
  actif: false,
  bus: null as THREE.Object3D | null,
  // seuls les rétroviseurs du bus conduit s'allument (il y en a plusieurs à la Station Liane)
  regler(bus: THREE.Object3D | null) {
    if (bus === this.bus) return
    this.bus = bus; this.actif = !!bus
    for (const m of liste) m.visible = false
    bus?.traverse((o) => { if (liste.includes(o)) o.visible = true })
  },
}
export function creerRetroviseursBus(): THREE.Object3D[] {
  const groupesCrees = busMirrorFaces.map((face) => {
    const groupe = new THREE.Group()
    groupe.position.copy(face.position); groupe.quaternion.copy(face.quaternion)
    groupes.push({ nom: face.position.x < -1 ? 'gauche' : face.position.x > 1 ? 'droit' : 'intérieur', groupe, base: face.quaternion.clone() })
    face.geometry.computeBoundingBox()
    const size = face.geometry.boundingBox!.getSize(new THREE.Vector3()), big = Math.max(size.x, size.y) // la finesse suit la forme de la glace (le rétroviseur intérieur est très large)
    const miroir = new Reflector(face.geometry, { textureWidth: Math.round(800 * size.x / big), textureHeight: Math.round(800 * size.y / big), multisample: 4, color: 0xd8dde0, clipBias: 0.003 })
    const dessiner = miroir.onBeforeRender
    let image = 0
    miroir.onBeforeRender = (renderer, scene, camera, geometry, material, group) => {
      if (!miroirs.actif || (image++ & 1)) return
      dessiner.call(miroir, renderer, scene, camera, geometry, material, group)
    }
    miroir.visible = false
    liste.push(miroir) // éteint, c'est la glace d'origine (grise) qui reste visible
    groupe.add(miroir)
    return groupe
  })
  appliquerRetros(false)
  return groupesCrees
}
