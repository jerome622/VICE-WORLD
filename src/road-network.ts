export const ROAD_X = [-180, -90, 0, 90, 180] as const
export const ROAD_Z = [-46, 35, 116, 197] as const

export type MapPoint = { x: number; z: number }
export type RoadNode = { id: string; xIndex: number; zIndex: number; x: number; z: number }
export type RoadEdge = { from: string; to: string; axis: 'x' | 'z'; length: number }
export type RoadRoute = { approach: MapPoint; path: RoadNode[]; distance: number }
export type SidewalkNode = { id: string; x: number; z: number }
export type SidewalkEdge = { from: SidewalkNode; to: SidewalkNode; length: number }

const roadNodeId = (xIndex: number, zIndex: number) => `${xIndex},${zIndex}`
export const ROAD_NODES: RoadNode[] = ROAD_Z.flatMap((z, zIndex) => ROAD_X.map((x, xIndex) => ({ id: roadNodeId(xIndex, zIndex), xIndex, zIndex, x, z })))
export const ROAD_EDGES: RoadEdge[] = [
  ...ROAD_Z.flatMap((_, zIndex) => ROAD_X.slice(0, -1).map((_, xIndex) => ({ from: roadNodeId(xIndex, zIndex), to: roadNodeId(xIndex + 1, zIndex), axis: 'x' as const, length: ROAD_X[xIndex + 1]! - ROAD_X[xIndex]! }))),
  ...ROAD_X.flatMap((_, xIndex) => ROAD_Z.slice(0, -1).map((_, zIndex) => ({ from: roadNodeId(xIndex, zIndex), to: roadNodeId(xIndex, zIndex + 1), axis: 'z' as const, length: ROAD_Z[zIndex + 1]! - ROAD_Z[zIndex]! }))),
]
const roadAdjacency = new Map<string, string[]>()
for (const edge of ROAD_EDGES) {
  roadAdjacency.set(edge.from, [...(roadAdjacency.get(edge.from) ?? []), edge.to])
  roadAdjacency.set(edge.to, [...(roadAdjacency.get(edge.to) ?? []), edge.from])
}
export const ROAD_GRAPH = { nodes: ROAD_NODES, edges: ROAD_EDGES, neighbors: (id: string) => roadAdjacency.get(id) ?? [] }
export const hasRoadEdge = (x1: number, z1: number, x2: number, z2: number) => roadAdjacency.get(roadNodeId(x1, z1))?.includes(roadNodeId(x2, z2)) ?? false

const sidewalkNodes = new Map<string, SidewalkNode>()
const sidewalkEdges: SidewalkEdge[] = []
const sidewalkNode = (id: string, x: number, z: number) => {
  let node = sidewalkNodes.get(id)
  if (!node) { node = { id, x, z }; sidewalkNodes.set(id, node) }
  return node
}
const addWalkEdge = (from: SidewalkNode, to: SidewalkNode) => sidewalkEdges.push({ from, to, length: Math.hypot(to.x - from.x, to.z - from.z) })
for (let zIndex = 0; zIndex < ROAD_Z.length; zIndex++) for (const side of [-1, 1]) for (let xIndex = 0; xIndex < ROAD_X.length - 1; xIndex++) {
  addWalkEdge(sidewalkNode(`h:${xIndex}:${zIndex}:${side}`, ROAD_X[xIndex]!, ROAD_Z[zIndex]! + side * 9.5), sidewalkNode(`h:${xIndex + 1}:${zIndex}:${side}`, ROAD_X[xIndex + 1]!, ROAD_Z[zIndex]! + side * 9.5))
}
for (let xIndex = 0; xIndex < ROAD_X.length; xIndex++) for (const side of [-1, 1]) for (let zIndex = 0; zIndex < ROAD_Z.length - 1; zIndex++) {
  addWalkEdge(sidewalkNode(`v:${xIndex}:${zIndex}:${side}`, ROAD_X[xIndex]! + side * 9.5, ROAD_Z[zIndex]!), sidewalkNode(`v:${xIndex}:${zIndex + 1}:${side}`, ROAD_X[xIndex]! + side * 9.5, ROAD_Z[zIndex + 1]!))
}
for (let zIndex = 0; zIndex < ROAD_Z.length; zIndex++) for (let xIndex = 0; xIndex < ROAD_X.length; xIndex++) for (const side of [-1, 1]) {
  addWalkEdge(sidewalkNode(`h:${xIndex}:${zIndex}:${side}`, ROAD_X[xIndex]!, ROAD_Z[zIndex]! + side * 9.5), sidewalkNode(`v:${xIndex}:${zIndex}:${-side}`, ROAD_X[xIndex]! + -side * 9.5, ROAD_Z[zIndex]!))
}
export const SIDEWALK_GRAPH = { nodes: [...sidewalkNodes.values()], edges: sidewalkEdges }

export function nearestIntersection(x: number, z: number): RoadNode {
  let nearest = ROAD_NODES[0]!
  let distance = Infinity
  for (const node of ROAD_NODES) {
    const next = (node.x - x) ** 2 + (node.z - z) ** 2
    if (next < distance) { nearest = node; distance = next }
  }
  return nearest
}

export function findRoadPath(startX: number, startZ: number, endX: number, endZ: number): RoadNode[] {
  const start = roadNodeId(startX, startZ), goal = roadNodeId(endX, endZ)
  const distances = new Map<string, number>([[start, 0]])
  const previous = new Map<string, string>()
  const open = [start]
  const visited = new Set<string>()
  while (open.length) {
    open.sort((a, b) => distances.get(a)! - distances.get(b)!)
    const current = open.shift()!
    if (visited.has(current)) continue
    visited.add(current)
    if (current === goal) break
    for (const neighbor of ROAD_GRAPH.neighbors(current)) {
      if (visited.has(neighbor)) continue
      const [x1, z1] = current.split(',').map(Number), [x2, z2] = neighbor.split(',').map(Number)
      const length = Math.hypot(ROAD_X[x2!]! - ROAD_X[x1!]!, ROAD_Z[z2!]! - ROAD_Z[z1!]!)
      const distance = distances.get(current)! + length
      if (distance >= (distances.get(neighbor) ?? Infinity)) continue
      distances.set(neighbor, distance); previous.set(neighbor, current); open.push(neighbor)
    }
  }
  if (!distances.has(goal)) return []
  const path: RoadNode[] = []
  let current: string | undefined = goal
  while (current) {
    const [xIndex, zIndex] = current.split(',').map(Number)
    path.push(ROAD_NODES.find(node => node.xIndex === xIndex && node.zIndex === zIndex)!)
    current = previous.get(current)
  }
  return path.reverse()
}

export function findRoadRoute(x: number, z: number, endX: number, endZ: number): RoadRoute | null {
  let approach: MapPoint = { x: ROAD_X[0], z: ROAD_Z[0] }
  let endpoints: RoadNode[] = []
  let nearestDistanceSq = Infinity
  const consider = (candidate: MapPoint, nodes: RoadNode[]) => {
    const distanceSq = (x - candidate.x) ** 2 + (z - candidate.z) ** 2
    if (distanceSq < nearestDistanceSq) { approach = candidate; endpoints = nodes; nearestDistanceSq = distanceSq }
  }
  for (const edge of ROAD_EDGES) {
    const a = ROAD_NODES.find(node => node.id === edge.from)!, b = ROAD_NODES.find(node => node.id === edge.to)!
    const t = edge.axis === 'x' ? THREEClamp((x - a.x) / (b.x - a.x)) : THREEClamp((z - a.z) / (b.z - a.z))
    consider({ x: a.x + (b.x - a.x) * t, z: a.z + (b.z - a.z) * t }, [a, b])
  }
  let best: RoadRoute | null = null
  for (const endpoint of endpoints) {
    const path = findRoadPath(endpoint.xIndex, endpoint.zIndex, endX, endZ)
    if (!path.length) continue
    let distance = Math.sqrt(nearestDistanceSq) + Math.hypot(approach.x - endpoint.x, approach.z - endpoint.z)
    for (let i = 1; i < path.length; i++) distance += Math.hypot(path[i]!.x - path[i - 1]!.x, path[i]!.z - path[i - 1]!.z)
    if (!best || distance < best.distance) best = { approach, path, distance }
  }
  return best
}
const THREEClamp = (value: number) => Math.max(0, Math.min(1, value))
