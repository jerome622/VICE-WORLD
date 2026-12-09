import * as THREE from 'three'
import { OsmRoadNetwork, type OSMRoad } from './osm-network'

type Point = { x: number; z: number }
type Road = { id: number; width: number; points: Point[] }
type Building = { id: number; height: number; points: Point[] }
type TileData = { id: string; bounds: { minX: number; maxX: number; minZ: number; maxZ: number }; roads: Road[]; buildings: Building[] }
type TileMeta = TileData['bounds'] & { id: string; url: string }
type Manifest = { tiles: TileMeta[] }
type RoadData = { roads: OSMRoad[] }
type LoadedTile = { root: THREE.Group; colliders: THREE.Box3[]; meta: TileMeta }

const colors = ['#d9c6aa', '#cfb99c', '#e0cfb6', '#c8b296', '#d5c1a5']

function makeTile(data: TileData) {
  const root = new THREE.Group()
  root.name = `osm-sector:${data.id}`
  const width = data.bounds.maxX - data.bounds.minX
  const depth = data.bounds.maxZ - data.bounds.minZ
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(width, depth), new THREE.MeshStandardMaterial({ color: '#cbb995', roughness: 0.98 }))
  ground.rotation.x = -Math.PI / 2
  ground.position.set((data.bounds.minX + data.bounds.maxX) / 2, -0.02, (data.bounds.minZ + data.bounds.maxZ) / 2)
  ground.receiveShadow = true
  root.add(ground)

  const roadGeometry = new THREE.PlaneGeometry(1, 1)
  roadGeometry.rotateX(-Math.PI / 2)
  if (data.roads.length) {
    const roads = new THREE.InstancedMesh(roadGeometry, new THREE.MeshStandardMaterial({ color: '#555b59', roughness: 0.96 }), data.roads.length)
    const matrix = new THREE.Matrix4()
    const position = new THREE.Vector3()
    const scale = new THREE.Vector3()
    const rotation = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    data.roads.forEach((road, index) => {
      const a = road.points[0]!, b = road.points[1]!
      const dx = b.x - a.x, dz = b.z - a.z
      const length = Math.hypot(dx, dz)
      position.set((a.x + b.x) / 2, 0.008, (a.z + b.z) / 2)
      rotation.setFromAxisAngle(up, Math.atan2(-dx, -dz))
      scale.set(road.width, 1, length)
      matrix.compose(position, rotation, scale)
      roads.setMatrixAt(index, matrix)
    })
    roads.instanceMatrix.needsUpdate = true
    roads.receiveShadow = true
    roads.computeBoundingSphere()
    root.add(roads)
  }

  const colliders: THREE.Box3[] = []
  if (data.buildings.length) {
    const buildings = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.88 }), data.buildings.length)
    const matrix = new THREE.Matrix4()
    const position = new THREE.Vector3()
    const scale = new THREE.Vector3()
    data.buildings.forEach((building, index) => {
      const minX = Math.min(...building.points.map((p) => p.x)), maxX = Math.max(...building.points.map((p) => p.x))
      const minZ = Math.min(...building.points.map((p) => p.z)), maxZ = Math.max(...building.points.map((p) => p.z))
      const sizeX = Math.max(2, maxX - minX), sizeZ = Math.max(2, maxZ - minZ)
      position.set((minX + maxX) / 2, building.height / 2, (minZ + maxZ) / 2)
      scale.set(sizeX, building.height, sizeZ)
      matrix.compose(position, new THREE.Quaternion(), scale)
      buildings.setMatrixAt(index, matrix)
      buildings.setColorAt(index, new THREE.Color(colors[building.id % colors.length]!))
      colliders.push(new THREE.Box3().setFromCenterAndSize(position.clone(), scale.clone()))
    })
    buildings.instanceMatrix.needsUpdate = true
    if (buildings.instanceColor) buildings.instanceColor.needsUpdate = true
    buildings.castShadow = true
    buildings.receiveShadow = true
    buildings.computeBoundingSphere()
    root.add(buildings)
  }
  return { root, colliders }
}

export class OsmDistrict {
  private readonly scene: THREE.Scene
  private readonly onProgress: (loaded: number, total: number) => void
  private manifest: Manifest | null = null
  private network: OsmRoadNetwork | null = null
  private readonly loaded = new Map<string, LoadedTile>()
  private readonly desired = new Set<string>()
  private readonly queue: string[] = []
  private readonly failed = new Set<string>()
  private lastDesiredKey = ''
  private active = false
  private pumping = false

  constructor(scene: THREE.Scene, onProgress: (loaded: number, total: number) => void) {
    this.scene = scene
    this.onProgress = onProgress
  }

  async activate(position: THREE.Vector3) {
    if (!this.active) this.failed.clear()
    this.active = true
    if (!this.manifest) {
      const response = await fetch('/data/palm-bay/manifest.json')
      if (!response.ok) throw new Error(`Impossible de charger le manifeste OSM (${response.status})`)
      this.manifest = await response.json() as Manifest
    }
    if (!this.network) {
      const response = await fetch('/data/palm-bay/network.json')
      if (!response.ok) throw new Error(`Impossible de charger le graphe routier OSM (${response.status})`)
      const data = await response.json() as RoadData
      this.network = new OsmRoadNetwork(data.roads)
    }
    this.update(position)
  }

  getNetwork() { return this.network }

  getStats() {
    return {
      loaded: this.loaded.size,
      desired: this.desired.size,
      total: this.manifest?.tiles.length ?? 0,
    }
  }

  update(position: THREE.Vector3) {
    if (!this.active || !this.manifest) return
    this.desired.clear()
    for (const tile of this.manifest.tiles) {
      const dx = Math.max(tile.minX - position.x, 0, position.x - tile.maxX)
      const dz = Math.max(tile.minZ - position.z, 0, position.z - tile.maxZ)
      const distanceSq = dx * dx + dz * dz
      const wanted = distanceSq <= 12 * 12
      if (wanted) this.desired.add(tile.id)
      const loaded = this.loaded.get(tile.id)
      if (loaded && !wanted && distanceSq > 70 * 70) {
        this.removeTile(tile.id, loaded)
      } else if (loaded) loaded.root.visible = wanted
      else if (wanted && !this.failed.has(tile.id) && !this.queue.includes(tile.id)) this.queue.push(tile.id)
    }
    const desiredKey = [...this.desired].sort().join(',')
    if (desiredKey !== this.lastDesiredKey) {
      this.lastDesiredKey = desiredKey
      this.onProgress(this.loaded.size, this.manifest.tiles.length)
    }
    if (!this.pumping) void this.pump().catch((error: unknown) => console.error('OSM sector loader failed', error))
  }

  setVisible(visible: boolean) {
    this.active = visible
    if (!visible) {
      this.queue.length = 0
      for (const [id, tile] of this.loaded) this.removeTile(id, tile)
      return
    }
    for (const tile of this.loaded.values()) tile.root.visible = this.desired.has(tile.meta.id)
    if (!this.pumping) void this.pump().catch((error: unknown) => console.error('OSM sector loader failed', error))
  }

  getColliders() {
    return [...this.desired].flatMap((id) => this.loaded.get(id)?.colliders ?? [])
  }

  dispose() {
    this.active = false
    this.queue.length = 0
    for (const [id, tile] of this.loaded) this.removeTile(id, tile)
  }

  private async pump() {
    if (!this.manifest || !this.active || this.pumping) return
    this.pumping = true
    try {
      while (this.queue.length && this.active) {
        const id = this.queue.shift()!
        if (!this.desired.has(id) || this.loaded.has(id)) continue
        const meta = this.manifest.tiles.find((tile) => tile.id === id)
        if (!meta) continue
        try {
          const response = await fetch(meta.url)
          if (!response.ok) throw new Error(`Impossible de charger le secteur ${id} (${response.status})`)
          const data = await response.json() as TileData
          if (!this.active) break
          const tile = makeTile(data)
          tile.root.visible = this.desired.has(id)
          this.scene.add(tile.root)
          this.loaded.set(id, { ...tile, meta })
          this.onProgress(this.loaded.size, this.manifest.tiles.length)
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
        } catch (error) {
          this.failed.add(id)
          this.onProgress(-1, this.manifest.tiles.length)
          console.error(error)
        }
      }
    } finally {
      this.pumping = false
    }
  }

  private removeTile(id: string, tile: LoadedTile) {
    this.scene.remove(tile.root)
    tile.root.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      const materials = Array.isArray(object.material) ? object.material : [object.material]
      materials.forEach((material) => material.dispose())
    })
    this.loaded.delete(id)
  }
}
