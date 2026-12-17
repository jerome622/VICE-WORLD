// Schéma des secteurs et graphe routier (sans Three.js, testable avec node). Unités des fichiers : décimètres.
export type Sector = {
  id: string; x: number; z: number; size: number; step: number
  sol?: boolean
  // relevés OpenStreetMap des secteurs pilotes (mètres)
  releves?: { passages: number[][]; arrets: number[][]; places: number[][]; axes: number[]; velo: number[][] } // matières du sol relevées pour ce secteur
  beside?: Sector[] // relief des secteurs voisins, pour les bouts de rue qui dépassent
  emprunte?: true // des rues au sol sortent du secteur : relief des voisins prêté, et ce qui dépasse est recoupé dessus
  recoupe?: true // secteur avec rue à fiche : toutes les chaussées recoupées sur le sol
  heights: number[] // grille (size/step + 1)², ligne 0 au nord, colonne 0 à l'ouest
  buildings: Array<{ h: number | null; base: number | null; ring: number[] }> // h en mètres, base = altitude NGF en m, ring = [x,z,…]
  roads: Array<{ w: number; kind: string; oneway: -1 | 0 | 1; level: number; sol?: string; pts: number[] }> // pts = [x,y,z,…]
  water: number[][]
}
// <id>.eau.json : polygones [anneau extérieur, trous…] et lignes de quai, en décimètres [x,z,…]
export type Ground = { water: number[][][]; sand: number[][][]; rock: number[][][]; quays: number[][] }
export type Manifest = { name: string; source: string; license: string; size: number; tiles: Array<{ id: string; x: number; z: number }> }

// Altitude en mètres au point (x, z) en mètres, interpolée dans la grille du secteur.
export function heightAt(s: Sector, x: number, z: number) {
  const n = s.size / s.step + 1
  const u = Math.max(0, Math.min(n - 1.001, (x * 10 - s.x) / s.step)), v = Math.max(0, Math.min(n - 1.001, (z * 10 - s.z) / s.step))
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
  const h = (c: number, r: number) => s.heights[r * n + c]! / 10
  return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b
}

// Altitude sur les triangles réellement dessinés (pas de 5 m) : ce qui est posé dessus ne s'enfonce pas.
export function surfaceAt(s: Sector, x: number, z: number) {
  const n = s.size / s.step + 1
  const u = Math.max(0, Math.min(n - 1.001, (x * 10 - s.x) / s.step)), v = Math.max(0, Math.min(n - 1.001, (z * 10 - s.z) / s.step))
  const i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j
  const h = (c: number, r: number) => s.heights[r * n + c]! / 10
  return a + b <= 1 ? h(i, j) + (h(i + 1, j) - h(i, j)) * a + (h(i, j + 1) - h(i, j)) * b
    : h(i + 1, j + 1) + (h(i, j + 1) - h(i + 1, j + 1)) * (1 - a) + (h(i + 1, j) - h(i + 1, j + 1)) * (1 - b)
}

export type Node = { x: number; y: number; z: number; out: Array<{ to: number; length: number }>; links: number[] }

// Les tronçons BD TOPO se raccordent à leurs extrémités ; l'altitude distingue ponts et tunnels.
export function buildGraph(sectors: Sector[]) {
  const nodes: Node[] = []
  // grille de 1,5 m : un point se raccorde au nœud voisin (≤ 1,5 m, ≤ 2,5 m de hauteur) même de l'autre côté d'une frontière d'arrondi
  const grid = new Map<string, number[]>()
  const node = (x: number, y: number, z: number) => {
    const cx = Math.floor(x / 15), cz = Math.floor(z / 15)
    for (let i = cx - 1; i <= cx + 1; i++) for (let j = cz - 1; j <= cz + 1; j++) for (const id of grid.get(`${i},${j}`) ?? []) {
      const n = nodes[id]!
      if (Math.abs(n.x * 10 - x) > 15 || Math.abs(n.z * 10 - z) > 15) continue
      // altitude 0,0 = donnée absente à l'extrémité du tronçon : elle se raccorde à n'importe quel niveau et prend celui du voisin
      if (y === 0 || n.y === 0 || Math.abs(n.y * 10 - y) <= 25) { if (n.y === 0) n.y = y / 10; return id }
    }
    const id = nodes.push({ x: x / 10, y: y / 10, z: z / 10, out: [], links: [] }) - 1
    const key = `${cx},${cz}`
    grid.set(key, [...(grid.get(key) ?? []), id])
    return id
  }
  for (const sector of sectors) for (const road of sector.roads) {
    if (road.kind === 'Sentier' || road.kind === 'Escalier') continue // pour les piétons, pas pour le GPS routier
    for (let i = 3; i < road.pts.length; i += 3) {
      const a = node(road.pts[i - 3]!, road.pts[i - 2]!, road.pts[i - 1]!), b = node(road.pts[i]!, road.pts[i + 1]!, road.pts[i + 2]!)
      if (a === b) continue
      const length = Math.hypot(nodes[a]!.x - nodes[b]!.x, nodes[a]!.z - nodes[b]!.z)
      if (road.oneway >= 0) nodes[a]!.out.push({ to: b, length })
      if (road.oneway <= 0) nodes[b]!.out.push({ to: a, length })
      nodes[a]!.links.push(b)
      nodes[b]!.links.push(a)
    }
  }
  return nodes
}

// Plus grand ensemble relié (sans tenir compte des sens uniques).
export function largestComponent(nodes: Node[]) {
  const seen = new Set<number>()
  let best: number[] = []
  nodes.forEach((_, start) => {
    if (seen.has(start)) return
    const part = [start]
    seen.add(start)
    for (let i = 0; i < part.length; i++) for (const next of nodes[part[i]!]!.links) if (!seen.has(next)) { seen.add(next); part.push(next) }
    if (part.length > best.length) best = part
  })
  return best
}

// Dijkstra avec sens uniques. shortcut: file triée à chaque tour, passer à un tas pour la région entière.
export function route(nodes: Node[], from: number, to: number) {
  const distance = new Map([[from, 0]]), previous = new Map<number, number>(), open = new Set([from])
  while (open.size) {
    let current = -1
    for (const id of open) if (current < 0 || distance.get(id)! < distance.get(current)!) current = id
    open.delete(current)
    if (current === to) {
      const path = [to]
      while (path[0] !== from) path.unshift(previous.get(path[0]!)!)
      return { path, length: distance.get(to)! }
    }
    for (const edge of nodes[current]!.out) {
      const d = distance.get(current)! + edge.length
      if (d < (distance.get(edge.to) ?? Infinity)) { distance.set(edge.to, d); previous.set(edge.to, current); open.add(edge.to) }
    }
  }
  return null
}
