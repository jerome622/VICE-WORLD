// Marquages relevés à leur place exacte sur la photo aérienne IGN, et grands arbres en rangée des fiches de rue.
// Z zigzag jaune d'arrêt de bus, V bande verte à triangles (traversée cyclable), C pictogramme vélo et flèche, F flèche « tourne à gauche », R flèche de rabattement (vers la droite), I îlot peint triangulaire.
import type { Mesh } from './batiments.ts'
import { surfaceAt, type Sector } from './data.ts'
import { drape, soilAt } from './sol.ts'
import { RELEVES } from './releves-routes.ts'
import { ROAD, frame, type Network } from './rues.ts'

type Marque = [genre: 'Z' | 'V' | 'C' | 'F' | 'R' | 'I' | 'L' | 'B', x1: number, z1: number, x2: number, z2: number]
export const MARQUES: Record<string, Marque[]> = {
// début relevés
  '1198_14133': [['I', -1938.9, 3820.6, -1935.6, 3830.6], ['I', -1888.2, 3958.9, -1892.0, 3946.9]],
  '1198_14134': [['Z', -1896.8, 3547.5, -1901.8, 3557.9], ['Z', -1857.9, 3479.4, -1864.2, 3492.4], ['R', -1879.2, 3286.2, -1878.4, 3291.8], ['F', -1923.0, 3618.0, -1922.0, 3615.2], ['C', -1827.2, 3374.9, -1828.0, 3377.8], ['C', -1841.8, 3386.2, -1842.6, 3389.1], ['C', -1825.0, 3323.5, -1825.2, 3326.5], ['C', -1819.0, 3295.8, -1819.2, 3298.8], ['C', -1818.8, 3268.2, -1819.0, 3271.2]],
  '1198_14135': [['V', -1766.0, 3131.1, -1763.2, 3135.6], ['Z', -2026.3, 2856.7, -2015.1, 2870.6], ['Z', -2019.8, 2863.9, -2015.3, 2870.3], ['Z', -1894.1, 3196.7, -1891.1, 3211.3], ['R', -1973.5, 2938.8, -1970.8, 2943.7], ['R', -1973.1, 2938.5, -1971.2, 2943.6], ['R', -1959.6, 2960.6, -1957.3, 2965.7], ['R', -1898.6, 3152.9, -1898.0, 3155.3], ['R', -1894.2, 3180.9, -1895.1, 3178.9], ['C', -1817.0, 3240.7, -1817.2, 3243.7], ['C', -1813.3, 3213.8, -1813.8, 3216.8], ['C', -1807.2, 3187.6, -1808.2, 3190.4], ['C', -1783.6, 3129.7, -1785.0, 3132.4], ['C', -1775.7, 3117.1, -1777.5, 3119.5]],
  '1198_14136': [['R', -2119.9, 2701.9, -2122.2, 2696.7], ['R', -2120.0, 2701.9, -2122.2, 2696.8], ['R', -2107.3, 2722.9, -2109.3, 2717.8]],
  '1199_14135': [['Z', -1561.7, 2928.1, -1557.4, 2924.8], ['Z', -1554.2, 2921.4, -1549.7, 2917.9], ['V', -1709.1, 3059.7, -1701.2, 3052.2], ['V', -1673.1, 3015.2, -1669.0, 3023.9], ['V', -1673.0, 3017.6, -1669.4, 3024.1], ['V', -1644.8, 3009.3, -1652.2, 3016.1], ['V', -1518.5, 2894.7, -1526.0, 2901.4], ['V', -1427.7, 2816.5, -1417.7, 2807.8], ['V', -1427.6, 2815.8, -1420.1, 2809.8], ['I', -1680.0, 2854.6, -1672.0, 2854.6]],
  '1199_14136': [['V', -1323.7, 2714.4, -1330.0, 2721.4], ['V', -1336.7, 2718.9, -1341.2, 2723.7]],
  '1199_14137': [['Z', -1726.6, 2206.5, -1732.2, 2222.0], ['Z', -1401.0, 1896.2, -1391.5, 1892.5]],
// fin relevés
}

// Rue du Cimetière (Le Portel), parking du cimetière à droite : traits de places (perpendiculaires, relevés sur la photo aérienne) et place bleue ; seul le bout dans la carte est posé
MARQUES['1198_14132'] = [['B', -1945.6, 4738.9, -1949.2, 4735.5], ['L', -1934.2, 4726.7, -1938.0, 4723.4], ['L', -1935.8, 4728.5, -1939.5, 4725.1], ['L', -1937.6, 4730.4, -1941.2, 4727.0], ['L', -1939.4, 4732.3, -1943.0, 4728.9], ['L', -1941.1, 4734.2, -1944.8, 4730.8], ['L', -1942.9, 4736.1, -1946.6, 4732.7], ['L', -1944.7, 4738.0, -1948.3, 4734.6], ['L', -1946.5, 4739.9, -1950.1, 4736.5], ['L', -1948.2, 4741.8, -1951.9, 4738.4], ['L', -1950.0, 4743.7, -1953.7, 4740.3], ['L', -1951.8, 4745.6, -1955.4, 4742.2], ['L', -1953.6, 4747.6, -1957.4, 4744.2], ['L', -1955.3, 4749.5, -1959.1, 4746.2]]

export function marques(mesh: Mesh, sector: Sector) {
  const raw = new Map() as Mesh['surfaces']
  for (const [genre, x1, z1, x2, z2] of MARQUES[sector.id] ?? []) {
    const long = Math.hypot(x2 - x1, z2 - z1), ux = (x2 - x1) / long, uz = (z2 - z1) / long
    // u : le long du marquage, v : en travers (positif à droite du sens)
    const at = (u: number, v: number) => [x1 + ux * u - uz * v, z1 + uz * u + ux * v] as const
    const tri = (name: string, lift: number, ...p: Array<readonly [number, number]>) => {
      const s = raw.get(name) ?? raw.set(name, { positions: [], uvs: [], colors: [] }).get(name)!
      const [a, b, c] = p as [readonly [number, number], readonly [number, number], readonly [number, number]]
      for (const [x, z] of (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]) > 0 ? [a, b, c] : [a, c, b]) { s.positions.push(x, soilAt(sector, x, z) + ROAD + lift, z); s.uvs.push(x, z); s.colors.push(1, 1, 1) }
    }
    // bande de (u1, v1) à (u2, v2), coupée tous les 2 m pour suivre le relief
    const bande = (name: string, u1: number, v1: number, u2: number, v2: number, large: number, lift = 0.016) => {
      const l = Math.hypot(u2 - u1, v2 - v1), n = Math.ceil(l / 2), pu = -(v2 - v1) / l * large / 2, pv = (u2 - u1) / l * large / 2
      for (let i = 0; i < n; i++) {
        const [a, b] = [i / n, (i + 1) / n].map((t) => [u1 + (u2 - u1) * t, v1 + (v2 - v1) * t]) as [number[], number[]]
        const q = [at(a[0]! + pu, a[1]! + pv), at(b[0]! + pu, b[1]! + pv), at(b[0]! - pu, b[1]! - pv), at(a[0]! - pu, a[1]! - pv)] as const
        tri(name, lift, q[0], q[1], q[2]); tri(name, lift, q[0], q[2], q[3])
      }
    }
    if (genre === 'Z') {
      const n = Math.max(2, Math.round(long / 2.4))
      bande('peinture_jaune', 0, -1, long, -1, 0.1)
      for (let i = 0; i < n; i++) bande('peinture_jaune', long * i / n, i % 2 ? 1 : -1, long * (i + 1) / n, i % 2 ? -1 : 1, 0.12)
    } else if (genre === 'L') {
      bande('peinture', 0, 0, long, 0, 0.1) // trait blanc de place de stationnement
    } else if (genre === 'B') {
      bande('velo_bleu', 0, 0, long, 0, 2.6) // place réservée, fond bleu
    } else if (genre === 'V') {
      bande('velo_vert', 0, 0, long, 0, 2, 0.012)
      for (let u = 0.3; u + 0.5 < long; u += 1.2) for (const v of [-0.5, 0.5]) tri('peinture', 0.018, at(u, v - 0.3), at(u, v + 0.3), at(u + 0.5, v))
    } else if (genre === 'I') {
      bande('peinture', 0, 0, long, -0.9, 0.14); bande('peinture', 0, 0, long, 0.9, 0.14); bande('peinture', long, -0.9, long, 0.9, 0.14)
      for (let u = 1.5; u < long; u += 1.3) bande('peinture', u, -0.9 * u / long, u + 0.5, 0.9 * u / long, 0.22)
    } else if (genre === 'R') {
      bande('peinture', 0, -0.15, long * 0.55, 0, 0.2); bande('peinture', long * 0.55, 0, long * 0.75, 0.3, 0.24)
      tri('peinture', 0.016, at(long * 0.68, 0.65), at(long, 0.8), at(long * 0.85, -0.05))
    } else if (genre === 'F') {
      bande('peinture', 0, 0, 3, 0, 0.18); tri('peinture', 0.016, at(3, -0.4), at(4, 0), at(3, 0.4))
      bande('peinture', 1.2, 0, 1.9, -0.7, 0.18); tri('peinture', 0.016, at(1.6, -1), at(2.4, -1.2), at(2.2, -0.4))
    } else { // vélo (deux roues et le cadre) puis flèche
      for (const u of [0, 0.9]) { for (const v of [u, u + 0.5]) bande('peinture', v, -0.3, v, 0.3, 0.08); for (const k of [-0.27, 0.27]) bande('peinture', u, k, u + 0.55, k, 0.07) }
      bande('peinture', 0.5, 0, 0.95, 0, 0.08)
      bande('peinture', 2, 0, 2.7, 0, 0.12); tri('peinture', 0.016, at(2.7, -0.3), at(3.3, 0), at(2.7, 0.3))
    }
  }
  drape(mesh, raw, sector)
}

// rangées d'arbres des fiches (`arbres` : côté, de, à, pas, distance à l'axe, taille) ; jamais dans un bâtiment ni sur une autre voie
export function rangees(net: Network, sector: Sector) {
  return net.roads.flatMap((road) => (RELEVES[sector.id]?.[road.index]?.fiche?.arbres ?? []).flatMap(([cote, de, a, pas, ecart, taille, forme]) =>
    Array.from({ length: Math.floor((Math.min(a, road.length) - de) / pas) + 1 }, (_, i) => {
      const f = frame(road, de + i * pas), x = f.x + f.nx * cote * ecart, z = f.z + f.nz * cote * ecart
      return { x, y: surfaceAt(sector, x, z), z, size: taille * (0.9 + (i % 3) * 0.1), kind: forme ?? i % 3, turn: i * 2.4 }
    }).filter((t) => !net.inBuilding(t.x, t.z) && !net.onRoad(t.x, t.z, road.id, 0.5))))
}
