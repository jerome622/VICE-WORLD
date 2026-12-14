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
// Angwatt F1 Max : plateau à 0,266, poignées en (±0,296 ; 1,067 ; -0,246) ; bras réglés à la mesure
export const POSE2: Record<string, [number, number, number]> = { ...POSE, Bip01_Spine: [44, 0, 0], Bip01_L_UpperArm: [-42, 0, -39], Bip01_R_UpperArm: [-42, 0, 39], Bip01_L_Forearm: [40, 0, 0], Bip01_R_Forearm: [40, 0, 0], Bip01_L_Thigh: [-44, 0, -4], Bip01_R_Thigh: [-44, 0, 4] }
export const PLACE2 = { x: 0, y: 0.266, z: 0.06, yaw: 0 }

// les os ont une rotation d'origine propre : chaque réglage est une rotation dans les axes du modèle, ajoutée à la position
// que l'os aurait avec la pose actuelle de son parent (on traite les parents avant les enfants)
const ORDER = ['Bip01_Spine', 'Bip01_L_UpperArm', 'Bip01_R_UpperArm', 'Bip01_L_Forearm', 'Bip01_R_Forearm', 'Bip01_L_Thigh', 'Bip01_R_Thigh', 'Bip01_L_Calf', 'Bip01_R_Calf']
export function applyPose(model: THREE.Object3D, pose: Record<string, [number, number, number]> = POSE) {
  model.updateMatrixWorld(true)
  const m = model.getWorldQuaternion(new THREE.Quaternion()), mInv = m.clone().invert(), parent = new THREE.Quaternion()
  for (const name of ORDER) {
    const bone = model.getObjectByName(name), angles = pose[name]
    if (!bone || !angles) continue
    bone.userData.rest ??= bone.quaternion.clone()
    bone.parent!.getWorldQuaternion(parent)
    const world = m.clone().multiply(q(...angles)).multiply(mInv).multiply(parent.clone().multiply(bone.userData.rest as THREE.Quaternion))
    bone.quaternion.copy(parent.clone().invert().multiply(world))
    bone.updateMatrixWorld(true)
  }
}

// OOTD T30 : même pose de départ que l'Angwatt, à régler à la mesure (plateau à 0,254, poignées en (±0,294 ; 1,081 ; -0,172))
export const POSE3: Record<string, [number, number, number]> = { ...POSE, Bip01_Spine: [32, 0, 0], Bip01_L_UpperArm: [-24, 22, -30], Bip01_R_UpperArm: [-24, -22, 30], Bip01_L_Forearm: [7.5, 0, 0], Bip01_R_Forearm: [7.5, 0, 0], Bip01_L_Thigh: [-32, 0, -4], Bip01_R_Thigh: [-32, 0, 4] }
export const PLACE3 = { ...PLACE2, y: 0.25 }

// Langfeite GT3 : poignées en (±0,244 ; 1,10 ; -0,237), plateau à 0,28 ; pose de départ de l'Angwatt, à régler à la mesure
export const POSE4: Record<string, [number, number, number]> = { ...POSE, Bip01_Spine: [36, 0, 0], Bip01_L_UpperArm: [-24, 13.5, -38], Bip01_R_UpperArm: [-24, -13.5, 38], Bip01_L_Forearm: [0, 0, 0], Bip01_R_Forearm: [0, 0, 0], Bip01_L_Thigh: [-36, 0, -4], Bip01_R_Thigh: [-36, 0, 4] }
export const PLACE4 = { ...PLACE2, y: 0.275 }

// Begode Future 14 (monoroue, sans guidon) : debout sur les repose-pieds à ±0,22 m, bras le long du corps ; pose de départ, à régler à l'image
export const POSE5: Record<string, [number, number, number]> = { ...POSE, Bip01_Spine: [0, 0, 0], Bip01_L_UpperArm: [-5, 0, -62], Bip01_R_UpperArm: [-5, 0, 62], Bip01_L_Forearm: [-8, -14, -25], Bip01_R_Forearm: [-8, 14, 25], Bip01_L_Thigh: [0, 0, 15], Bip01_R_Thigh: [0, 0, -15], Bip01_L_Calf: [0, 0, -12], Bip01_R_Calf: [0, 0, 12] }
export const PLACE5 = { x: 0, y: 0.15, z: 0, yaw: 0 }

// Motobécane AV88 : pilote assis (bassin sur la selle à 0,93 m, pieds sur les pédales, mains aux poignées) ; angles trouvés par recherche dans le jeu, erreur 1 mm
export const POSE6: Record<string, [number, number, number]> = { ...POSE, Bip01_Spine: [28, 0, 0], Bip01_L_UpperArm: [-14.5, 0, -38.1], Bip01_R_UpperArm: [-14.5, 0, 38.1], Bip01_L_Forearm: [-31.7, 0, 0], Bip01_R_Forearm: [-31.7, 0, 0], Bip01_L_Thigh: [-84.8, 0, 8.4], Bip01_R_Thigh: [-84.8, 0, -8.4], Bip01_L_Calf: [57.7, 0, 0], Bip01_R_Calf: [57.7, 0, 0] }
export const PLACE6 = { x: 0, y: 0.035, z: 0.15, yaw: 0 }

export function createRider(style = 'scooter') {
  const [pose, place] = style === 'scooter6' ? [POSE6, PLACE6] : style === 'scooter5' ? [POSE5, PLACE5] : style === 'scooter4' ? [POSE4, PLACE4] : style === 'scooter3' ? [POSE3, PLACE3] : style === 'scooter2' ? [POSE2, PLACE2] : [POSE, PLACE]
  const group = new THREE.Group()
  group.visible = false // seulement quand on la conduit
  void loader.loadAsync(`/characters/${PLAYER_AVATAR}.glb`).then((gltf) => {
    const model = gltf.scene
    model.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false } })
    const holder = new THREE.Group()
    holder.rotation.y = Math.PI // le modèle regarde +Z, la trottinette avance vers -Z
    holder.add(model)
    holder.position.set(place.x, place.y, place.z)
    group.add(holder)
    applyPose(model, pose)
    const w = window as unknown as { __pilotes?: Record<string, unknown> }
    ;(w.__pilotes ??= {})[style] = { POSE: pose, PLACE: place, apply: () => { applyPose(model, pose); holder.position.set(place.x, place.y, place.z); holder.rotation.y = Math.PI + rad(place.yaw) }, model }
  }).catch((error: unknown) => console.error('pilote non chargé', error))
  return group
}
