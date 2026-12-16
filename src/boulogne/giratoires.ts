// Giratoires reconstruits un par un (docs/GIRATOIRES.md). Ici : seulement ce qui est commun (emprise, hauteurs, dessin) ;
// la géométrie et les équipements de chacun sont dans son propre fichier giratoires/gNN.ts. &giratoires=non : ancien rendu.
import type { Sector } from './data.ts'
import type { Mesh } from './batiments.ts'
import { inRing, lowered, pinceau } from './gambetta.ts'
import { g10 } from './giratoires/g10.ts'
import { g13 } from './giratoires/g13.ts'
import { g20 } from './giratoires/g20.ts'
import { g23 } from './giratoires/g23.ts'
import { g26 } from './giratoires/g26.ts'
import { g30 } from './giratoires/g30.ts'
import { g31 } from './giratoires/g31.ts'
import { g32 } from './giratoires/g32.ts'
import { g33 } from './giratoires/g33.ts'
import { g35 } from './giratoires/g35.ts'
import { g36 } from './giratoires/g36.ts'
import { g1 } from './giratoires/g1.ts'
import { g2 } from './giratoires/g2.ts'
import { g5 } from './giratoires/g5.ts'
import { g6 } from './giratoires/g6.ts'
import { g7 } from './giratoires/g7.ts'
import { g8 } from './giratoires/g8.ts'
import { g11 } from './giratoires/g11.ts'
import { g12 } from './giratoires/g12.ts'
import { g14 } from './giratoires/g14.ts'
import { g15 } from './giratoires/g15.ts'
import { g16 } from './giratoires/g16.ts'
import { g17 } from './giratoires/g17.ts'
import { g18 } from './giratoires/g18.ts'
import { g21 } from './giratoires/g21.ts'
import { g22 } from './giratoires/g22.ts'
import { g24 } from './giratoires/g24.ts'
import { g25 } from './giratoires/g25.ts'
import { g27 } from './giratoires/g27.ts'
import { g28 } from './giratoires/g28.ts'
import { g34 } from './giratoires/g34.ts'
import { g37 } from './giratoires/g37.ts'
import { g38 } from './giratoires/g38.ts'
import { g39 } from './giratoires/g39.ts'
import { g40 } from './giratoires/g40.ts'
import { g41 } from './giratoires/g41.ts'
import { g42 } from './giratoires/g42.ts'
import { g43 } from './giratoires/g43.ts'
import { g44 } from './giratoires/g44.ts'
import { g45 } from './giratoires/g45.ts'
import { g46 } from './giratoires/g46.ts'
import { g47 } from './giratoires/g47.ts'
import { g48 } from './giratoires/g48.ts'
import { g49 } from './giratoires/g49.ts'
import { g50 } from './giratoires/g50.ts'
import { g51 } from './giratoires/g51.ts'
import { g52 } from './giratoires/g52.ts'
import { g53 } from './giratoires/g53.ts'
import { g54 } from './giratoires/g54.ts'
import { g55 } from './giratoires/g55.ts'
import { g56 } from './giratoires/g56.ts'
import { g57 } from './giratoires/g57.ts'
import { g60 } from './giratoires/g60.ts'
import { g62 } from './giratoires/g62.ts'
import { g63 } from './giratoires/g63.ts'
import { g64 } from './giratoires/g64.ts'
import { g65 } from './giratoires/g65.ts'
import { g66 } from './giratoires/g66.ts'
import { g67 } from './giratoires/g67.ts'
import { g68 } from './giratoires/g68.ts'
import { g69 } from './giratoires/g69.ts'
import { g70 } from './giratoires/g70.ts'
import { g29 } from './giratoires/g29.ts'

type P = [number, number]
type Objet = { x: number; y: number; z: number }
export type Pinceau = ReturnType<typeof pinceau>
export type Giratoire = {
  centre: P; rayon: number; secteur: string // secteur du centre : c'est lui qui dessine
  zebras: number[][]; place: (p: number[]) => P; relief: Array<{ ring: P[]; h: number; mat: string }>
  hausse?: number // chaussée remontée quand le relief est en pente
  dessin: (mesh: Mesh, sector: Sector, road: number, outils: Pinceau) => void
  equipements: (sector: Sector) => { trees: Array<Objet & { size: number; kind: number; turn: number }>; lamps: Array<Objet & { angle: number; real: boolean }>; obstacles: Array<[number, number, number]> }
}
const TOUS: Giratoire[] = typeof location !== 'undefined' && location.search.includes('giratoires=non') ? [] : [g1, g2, g5, g6, g7, g8, g11, g12, g14, g15, g16, g17, g18, g21, g22, g24, g25, g27, g28, g34, g37, g38, g39, g40, g41, g42, g43, g44, g45, g46, g47, g48, g49, g50, g51, g52, g53, g54, g55, g56, g57, g60, g62, g63, g64, g65, g66, g67, g68, g69, g70, g10, g13, g20, g23, g26, g29, g30, g31, g32, g33, g35, g36]
const a = (x: number, z: number) => TOUS.find((g) => Math.hypot(x - g.centre[0], z - g.centre[1]) < g.rayon)
const baisse = (g: Giratoire) => (r: { h: number; mat: string }, x: number, z: number) => lowered(r, x, z, g.zebras, g.place)
export const inGiratoire = (x: number, z: number) => Boolean(a(x, z))
export function giratoireRaised(x: number, z: number) {
  const g = a(x, z)
  return g ? g.relief.reduce((h, r) => inRing(r.ring, x, z) ? Math.max(h, baisse(g)(r, x, z)) : h, 0) : 0
}
export const giratoiresDu = (id: string) => TOUS.filter((g) => g.secteur === id)
export const dessiner = (g: Giratoire, mesh: Mesh, sector: Sector, road: number) => g.dessin(mesh, sector, road, pinceau(mesh, sector, road + (g.hausse ?? 0), baisse(g)))
