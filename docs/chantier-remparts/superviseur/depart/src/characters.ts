import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

// Personnages Microsoft Rocketbox (licence MIT, voir public/characters/LICENCE.md).
export const PLAYER_AVATAR = 'Male_Adult_08'
export const PEDESTRIAN_AVATARS = [
  'Female_Adult_01', 'Male_Adult_01', 'Female_Adult_02', 'Male_Adult_03', 'Female_Adult_04', 'Male_Adult_05',
  'Female_Adult_07', 'Male_Adult_11', 'Female_Adult_09', 'Male_Adult_14', 'Female_Adult_12', 'Male_Adult_17',
]
type Move = 'idle' | 'walk' | 'run'

const loader = new GLTFLoader()
let animations: Promise<THREE.AnimationClip[]> | undefined

const shadowGeometry = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)
let shadowMaterial: THREE.MeshBasicMaterial | undefined
function contactShadow() {
  if (!shadowMaterial) {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 64
    const ctx = canvas.getContext('2d')!
    const gradient = ctx.createRadialGradient(32, 32, 2, 32, 32, 32)
    gradient.addColorStop(0, 'rgba(0,0,0,0.6)')
    gradient.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 64, 64)
    shadowMaterial = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(canvas), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })
  }
  const mesh = new THREE.Mesh(shadowGeometry, shadowMaterial)
  mesh.position.y = 0.025
  mesh.scale.set(0.9, 1, 0.7)
  return mesh
}

export class Character {
  readonly shadow = contactShadow()
  private mixer: THREE.AnimationMixer | null = null
  private readonly actions = {} as Record<Move, THREE.AnimationAction>
  private current: Move = 'idle'
  private readonly meshes: THREE.Mesh[] = []
  private casting = true

  constructor(parent: THREE.Object3D, avatar: string) {
    parent.add(this.shadow)
    void this.load(parent, avatar).catch((error: unknown) => console.error(`Personnage ${avatar} non chargé`, error))
  }

  private async load(parent: THREE.Object3D, avatar: string) {
    animations ??= loader.loadAsync('/characters/animations.glb').then((gltf) => gltf.animations)
    const [gltf, clips] = await Promise.all([loader.loadAsync(`/characters/${avatar}.glb`), animations])
    const model = gltf.scene
    model.rotation.y = Math.PI // le modèle regarde +Z, le jeu avance vers -Z
    model.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.castShadow = object.receiveShadow = true
      object.frustumCulled = false
      const material = object.material as THREE.MeshStandardMaterial
      if (material.map) material.map.anisotropy = 8
      this.meshes.push(object)
    })
    const hips = model.getObjectByName('Bip01')!.position.y
    this.mixer = new THREE.AnimationMixer(model)
    const sex = avatar.startsWith('Female') ? 'f' : 'm'
    for (const move of ['idle', 'walk', 'run'] as const) {
      const clip = clips.find((c) => c.name === `${sex}_${move}`)!.clone()
      // la hauteur des hanches suit la taille de ce personnage
      const root = clip.tracks.find((t) => t.name === 'Bip01.position')!
      const ratio = hips / root.values[1]!
      root.values = root.values.map((v, i) => i % 3 === 1 ? v * ratio : v)
      this.actions[move] = this.mixer.clipAction(clip)
    }
    this.actions[this.current].play()
    this.mixer.update(Math.random() * 3)
    parent.add(model)
  }

  animate(move: Move, rate: number, dt: number) {
    if (!this.mixer) return
    if (move !== this.current) {
      this.actions[move].reset().play().crossFadeFrom(this.actions[this.current], 0.22, false)
      this.current = move
    }
    this.actions[move].timeScale = rate
    this.mixer.update(dt)
  }

  setShadows(casting: boolean) {
    if (casting === this.casting || !this.meshes.length) return
    this.casting = casting
    for (const mesh of this.meshes) mesh.castShadow = casting
  }
}
