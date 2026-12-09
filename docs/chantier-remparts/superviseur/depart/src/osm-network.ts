export type MapPoint = { x: number; z: number }
export type OSMRoad = { id: number; name: string; highway: string; width: number; nodes: number[]; points: MapPoint[] }
export type OSMRoute = { path: MapPoint[]; destination: MapPoint; distance: number }
type Edge = { to: number; length: number }
type Projection = { road: OSMRoad; point: MapPoint; t: number; distance: number }
type PathResult = { nodes: number[]; distance: number }

const ROAD_SNAP_LIMIT = 12
const CLOSE = 0.015

export class OsmRoadNetwork {
  readonly roads: OSMRoad[]
  private readonly nodes = new Map<number, MapPoint>()
  private readonly adjacency = new Map<number, Edge[]>()

  constructor(roads: OSMRoad[]) {
    this.roads = roads.filter((road) => !['footway', 'path', 'steps', 'cycleway', 'pedestrian'].includes(road.highway))
    for (const road of this.roads) {
      const [from, to] = road.nodes
      const a = road.points[0], b = road.points[1]
      if (from === undefined || to === undefined || !a || !b) continue
      this.nodes.set(from, a)
      this.nodes.set(to, b)
      const length = Math.hypot(b.x - a.x, b.z - a.z)
      this.adjacency.set(from, [...(this.adjacency.get(from) ?? []), { to, length }])
      this.adjacency.set(to, [...(this.adjacency.get(to) ?? []), { to: from, length }])
    }
  }

  getPoints() { return [...this.nodes.values()] }

  nearestRoad(x: number, z: number): Projection | null {
    let nearest: Projection | null = null
    for (const road of this.roads) {
      const a = road.points[0], b = road.points[1]
      if (!a || !b) continue
      const dx = b.x - a.x, dz = b.z - a.z
      const lengthSq = dx * dx + dz * dz
      if (lengthSq < 1e-8) continue
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lengthSq))
      const point = { x: a.x + dx * t, z: a.z + dz * t }
      const distance = Math.hypot(x - point.x, z - point.z)
      if (!nearest || distance < nearest.distance) nearest = { road, point, t, distance }
    }
    return nearest
  }

  isPositionOnRoad(x: number, z: number, vehicleHalfWidth = 0): boolean {
    const nearest = this.nearestRoad(x, z)
    return Boolean(nearest && nearest.distance <= Math.max(0.25, nearest.road.width / 2 - vehicleHalfWidth + 0.1))
  }

  canMove(from: MapPoint, to: MapPoint, vehicleHalfWidth: number): boolean {
    const fromEdges = this.roads.map((road) => ({ road, projection: this.project(road, from.x, from.z) }))
      .filter(({ road, projection }) => projection.distance <= Math.max(0.25, road.width / 2 - vehicleHalfWidth + 0.1))
    const toEdges = this.roads.map((road) => ({ road, projection: this.project(road, to.x, to.z) }))
      .filter(({ road, projection }) => projection.distance <= Math.max(0.25, road.width / 2 - vehicleHalfWidth + 0.1))
    if (!fromEdges.length || !toEdges.length) return false
    for (const start of fromEdges) for (const end of toEdges) {
      if (start.road === end.road) return true
      const shared = start.road.nodes.find((node) => end.road.nodes.includes(node))
      if (shared === undefined) continue
      const junction = this.nodes.get(shared)
      if (!junction) continue
      const startGap = Math.hypot(start.projection.point.x - junction.x, start.projection.point.z - junction.z)
      const endGap = Math.hypot(end.projection.point.x - junction.x, end.projection.point.z - junction.z)
      if (startGap <= 5 && endGap <= 5) return true
    }
    return false
  }

  route(x: number, z: number, targetX: number, targetZ: number): OSMRoute | null {
    const start = this.nearestRoad(x, z)
    const end = this.nearestRoad(targetX, targetZ)
    if (!start || !end || end.distance > ROAD_SNAP_LIMIT || !this.isPositionOnRoad(x, z, 1.38)) return null

    let best: OSMRoute | null = null
    const [startA, startB] = start.road.nodes
    const [endA, endB] = end.road.nodes
    if (startA === undefined || startB === undefined || endA === undefined || endB === undefined) return null

    if (start.road === end.road) {
      const path = [start.point, end.point]
      const distance = start.distance + Math.hypot(start.point.x - end.point.x, start.point.z - end.point.z)
      best = { path, destination: end.point, distance }
    }
    const consider = (result: PathResult) => {
      const startPoint = this.nodes.get(result.nodes[0]!), endPoint = this.nodes.get(result.nodes[result.nodes.length - 1]!)
      if (!startPoint || !endPoint) return
      const distance = start.distance + Math.hypot(start.point.x - startPoint.x, start.point.z - startPoint.z)
        + result.distance + Math.hypot(end.point.x - endPoint.x, end.point.z - endPoint.z)
      if (best && distance >= best.distance) return
      const path: MapPoint[] = [start.point]
      for (const id of result.nodes) {
        const point = this.nodes.get(id)
        if (point && Math.hypot(path[path.length - 1]!.x - point.x, path[path.length - 1]!.z - point.z) > CLOSE) path.push(point)
      }
      if (Math.hypot(path[path.length - 1]!.x - end.point.x, path[path.length - 1]!.z - end.point.z) > CLOSE) path.push(end.point)
      best = { path, destination: end.point, distance }
    }
    for (const startNode of [startA, startB]) for (const endNode of [endA, endB]) {
      const result = this.findPath(startNode, endNode)
      if (result) consider(result)
    }
    return best
  }

  private project(road: OSMRoad, x: number, z: number): Projection {
    const a = road.points[0]!, b = road.points[1]!
    const dx = b.x - a.x, dz = b.z - a.z
    const lengthSq = dx * dx + dz * dz
    const t = lengthSq < 1e-8 ? 0 : Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / lengthSq))
    const point = { x: a.x + dx * t, z: a.z + dz * t }
    return { road, point, t, distance: Math.hypot(x - point.x, z - point.z) }
  }

  private findPath(start: number, goal: number): PathResult | null {
    const distances = new Map<number, number>([[start, 0]])
    const previous = new Map<number, number>()
    const open = [start]
    const visited = new Set<number>()
    while (open.length) {
      open.sort((a, b) => distances.get(a)! - distances.get(b)!)
      const current = open.shift()!
      if (visited.has(current)) continue
      visited.add(current)
      if (current === goal) break
      for (const edge of this.adjacency.get(current) ?? []) {
        if (visited.has(edge.to)) continue
        const distance = distances.get(current)! + edge.length
        if (distance >= (distances.get(edge.to) ?? Infinity)) continue
        distances.set(edge.to, distance)
        previous.set(edge.to, current)
        open.push(edge.to)
      }
    }
    const distance = distances.get(goal)
    if (distance === undefined) return null
    const nodes = [goal]
    while (nodes[0] !== start) {
      const parent = previous.get(nodes[0]!)
      if (parent === undefined) return null
      nodes.unshift(parent)
    }
    return { nodes, distance }
  }
}

