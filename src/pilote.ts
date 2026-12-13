import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { PLAYER_AVATAR } from './characters'

// Pilote de la trottinette : le même personnage que le joueur, figé en T puis plié à la main (pas d'animation).
// Repère du modèle : il regarde +Z, sa gauche est +X ; os sans rotation au repos, donc on tourne dans les axes du modèle.
const loader = new GLTFLoader()
const rad = THREE.MathUtils.degToRad
const q = (x: number, y: number, z: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(rad(x), rad(y), rad(z), 'XYZ'))

// angles en degrés (x, y, z), appliqués dans l'ordre z puis y puis x de l'os ; réglables à chaud via window.__pilote
export const POSE: Record<string, [number, number, number]> = {
  Bip01_Spine: [12, 0, 0],
  Bip01_L_UpperArm: [-32, 0, -30],
  Bip01_R_UpperArm: [-32, 0, 30],
  Bip01_L_Forearm: [0, 0, 0],
  Bip01_R_Forearm: [0, 0, 0],
  Bip01_L_Thigh: [0, 0, -4],
  Bip01_R_Thigh: [0, 0, 4],
  Bip01_L_Calf: [0, 0, 0],
  Bip01_R_Calf: [0, 0, 0],
}
// position du pilote sur le plateau (repère de la trottinette : avant -Z, plateau à y = 0,155)
export const PLACE = { x: 0, y: 0.155, z: 0.1, yaw: 0 }

// les os ont une rotation d'origine propre : chaque réglage est une rotation dans les axes du modèle, ajoutée à la position
// que l'os aurait avec la pose actuelle de son parent (on traite les parents avant les enfants)
const ORDER = ['Bip01_Spine', 'Bip01_L_UpperArm', 'Bip01_R_UpperArm', 'Bip01_L_Forearm', 'Bip01_R_Forearm', 'Bip01_L_Thigh', 'Bip01_R_Thigh', 'Bip01_L_Calf', 'Bip01_R_Calf']
export function applyPose(model: THREE.Object3D) {
  model.updateMatrixWorld(true)
  const m = model.getWorldQuaternion(new THREE.Quaternion()), mInv = m.clone().invert(), parent = new THREE.Quaternion()
  for (const name of ORDER) {
    const bone = model.getObjectByName(name), pose = POSE[name]
    if (!bone || !pose) continue
    bone.userData.rest ??= bone.quaternion.clone()
    bone.parent!.getWorldQuaternion(parent)
    const world = m.clone().multiply(q(...pose)).multiply(mInv).multiply(parent.clone().multiply(bone.userData.rest as THREE.Quaternion))
    bone.quaternion.copy(parent.clone().invert().multiply(world))
    bone.updateMatrixWorld(true)
  }
}

export function createRider() {
  const group = new THREE.Group()
  group.visible = false // seulement quand on la conduit
  void loader.loadAsync(`/characters/${PLAYER_AVATAR}.glb`).then((gltf) => {
    const model = gltf.scene
    model.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false } })
    const holder = new THREE.Group()
    holder.rotation.y = Math.PI // le modèle regarde +Z, la trottinette avance vers -Z
    holder.add(model)
    holder.position.set(PLACE.x, PLACE.y, PLACE.z)
    group.add(holder)
    applyPose(model)
    Object.assign(window, { __pilote: { POSE, PLACE, apply: () => { applyPose(model); holder.position.set(PLACE.x, PLACE.y, PLACE.z); holder.rotation.y = Math.PI + rad(PLACE.yaw) }, model } })
  }).catch((error: unknown) => console.error('pilote non chargé', error))
  return group
}
