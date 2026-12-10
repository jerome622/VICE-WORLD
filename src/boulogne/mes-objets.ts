// Objets posés à la main et corrections des éléments du jeu, avec l'éditeur (&editeur=1).
// Fichier : public/data/boulogne/mes-objets.json = { objets, corrections }. &mesobjets=non : tout cacher (jeu d'origine).
import { surfaceAt, type Sector } from './data.ts'
import type { Car, Prop, Tree } from './amenagements.ts'
import type { Box, Mesh } from './batiments.ts'
import type { Lamp } from './urbain.ts'
import { ROAD } from './rues.ts'

export type Type = 'arbre' | 'haie' | 'jardiniere' | 'banc' | 'poubelle' | 'voiture' | 'lampadaire'
// taille : arbres seulement (0,5 à 2,2) ; variante : forme de l'arbre (0 à 2) ; couleur : voitures seulement
// y et q : altitude et rotation complète [x, y, z, w], seulement si l'objet a été incliné avec les trois anneaux
export type MonObjet = { id: number; type: Type; x: number; z: number; angle: number; taille: number; variante: number; couleur: string; y?: number; q?: number[] }
// Correction d'un élément déjà dessiné par le jeu. cle = type + position d'origine (au dm près) ; « bat:<secteur>:<n°> » pour un bâtiment masqué.
// Clés : « bat:<secteur>:<n°> » bâtiment masqué ; « route:<secteur>:<n°> » voie masquée ; « piece:<secteur>:<genre>:<x>:<y>:<z> » boîte, vitre, disque… ;
// « enseigne:<secteur>:<x>:<z>:<texte> » ; « monument:<nom> ». echelle : multiplie les 3 dimensions d'une pièce ou d'un monument.
export type Correction = { cle: string; type: Type | 'batiment' | 'route' | 'piece' | 'enseigne' | 'monument' | 'mur'; q?: number[]; genre?: string; dim?: number[]; supprime?: boolean; x?: number; y?: number; z?: number; angle?: number; taille?: number; echelle?: number; variante?: number; couleur?: string }
// Construction posée à la main (onglet Remparts) : bloc, tour ronde ou sol à main levée (pts = [x, y, z] ; largeur 0 = zone fermée, sinon bande)
export type Construction = { id: number; type: 'bloc' | 'tour' | 'sol'; x: number; y: number; z: number; angle: number; l: number; h: number; e: number; r: number; largeur: number; matiere: string; pts: number[][]; q?: number[] } // q : rotation complète [x, y, z, w] (blocs et tours), sinon seulement angle
// « mur:<n°> » : morceau de mur du rempart (supprime, x/z = décalage, y = hauteur ajoutée au sommet)
export const URL_DONNEES = '/data/boulogne/mes-objets.json'
export const PEINTURES = ['#c8ccd0', '#22262b', '#8d9399', '#f1f1ee', '#7c1f22', '#233f66', '#3f4a41', '#b9b3a4', '#4d5156', '#1d1d20']
export const NOMS: Record<Type, string> = { arbre: 'Arbre', haie: 'Haie', jardiniere: 'Jardinière', banc: 'Banc', poubelle: 'Poubelle', voiture: 'Voiture garée', lampadaire: 'Lampadaire' }

export const mesObjetsOff = () => typeof location !== 'undefined' && location.search.includes('mesobjets=non')
export const editeurOn = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('editeur') === '1'

let liste: MonObjet[] = []
let corrections: Correction[] = []
let bati: Construction[] = []
export const constructions = () => bati
export const remplacerConstructions = (next: Construction[]) => { bati = next }
export const objets = () => liste
export const remplacer = (next: MonObjet[]) => { liste = next }
export const listeCorrections = () => corrections
export const remplacerCorrections = (next: Correction[]) => { corrections = next }
export const etat = () => JSON.stringify({ objets: liste, corrections, constructions: bati })
export function restaurer(json: string) {
  const d = JSON.parse(json) as { objets: MonObjet[]; corrections: Correction[]; constructions?: Construction[] }
  liste = d.objets; corrections = d.corrections; bati = d.constructions ?? []
}

export async function chargerMesObjets() {
  if (mesObjetsOff()) return
  try {
    const r = await fetch(URL_DONNEES, { cache: 'no-store' })
    const data: unknown = r.ok && r.headers.get('content-type')?.includes('json') ? await r.json() : []
    // ancien format : une simple liste d'objets
    const d = (Array.isArray(data) ? { objets: data } : data) as { objets?: MonObjet[]; corrections?: Correction[]; constructions?: Construction[] }
    liste = (d.objets ?? []).filter((o) => typeof o.x === 'number' && typeof o.z === 'number')
    corrections = (d.corrections ?? []).filter((c) => typeof c.cle === 'string')
    bati = (d.constructions ?? []).filter((c) => c && typeof c.matiere === 'string' && Array.isArray(c.pts))
  } catch { liste = []; corrections = []; bati = [] }
}

// Enregistre sur le disque (serveur de développement seulement). Renvoie false si ça échoue.
export async function enregistrer(): Promise<boolean> {
  try { return (await fetch('/api/mes-objets', { method: 'POST', headers: { 'content-type': 'application/json' }, body: etat() })).ok } catch { return false }
}

const dans = (s: Sector, o: { x: number; z: number }) => o.x * 10 >= s.x && o.x * 10 < s.x + s.size && o.z * 10 >= s.z && o.z * 10 < s.z + s.size

// ---- éléments du jeu : repérage et corrections
type Item = { x: number; y: number; z: number; angle?: number; turn?: number; size?: number; kind?: number | string; color?: string }
export type Entree = { cle: string; type: Type; item: Item; base: Item }
export const cleDe = (type: string, x: number, z: number) => `${type}:${Math.round(x * 10)}:${Math.round(z * 10)}`

// Photographie des éléments tels que le jeu les a générés (avant toute correction).
export function capturer(trees: Tree[], props: Prop[], cars: Car[], lamps: Lamp[]): Entree[] {
  const vus = new Map<string, number>(), out: Entree[] = []
  const add = (type: Type, item: Item) => {
    const k = cleDe(type, item.x, item.z), n = vus.get(k) ?? 0
    vus.set(k, n + 1)
    out.push({ cle: n ? `${k}#${n}` : k, type, item, base: { ...item } })
  }
  trees.forEach((t) => add('arbre', t)); props.forEach((p) => add(p.kind, p)); cars.forEach((c) => add('voiture', c)); lamps.forEach((l) => add('lampadaire', l))
  return out
}

// Remet chaque élément dans son état d'origine puis applique les corrections. Renvoie les éléments retirés.
export function appliquer(registre: Entree[], yAt: (x: number, z: number) => number): Set<Item> {
  const par = new Map((mesObjetsOff() ? [] : corrections).map((c) => [c.cle, c]))
  const absents = new Set<Item>()
  for (const { cle, item, base } of registre) {
    Object.assign(item, base)
    const c = par.get(cle)
    if (!c) continue
    if (c.supprime || c.q) { absents.add(item); continue } // incliné : redessiné à part (inclines())
    if (c.x !== undefined && c.z !== undefined) { item.x = c.x; item.z = c.z; item.y = yAt(c.x, c.z) }
    if (c.angle !== undefined) { if ('turn' in item) item.turn = c.angle; else item.angle = c.angle }
    if (c.taille !== undefined) item.size = c.taille
    if (c.variante !== undefined && typeof item.kind === 'number') item.kind = c.variante
    if (c.couleur !== undefined) item.color = c.couleur
  }
  return absents
}

// bâtiment ou voie masqué, déplacé ou tourné : l'original disparaît (un déplacé est redessiné ailleurs par deplaces())
const touche = (c: Correction) => !!c.supprime || c.x !== undefined || c.z !== undefined || c.y !== undefined || !!c.q
export const batimentsMasques = (secteur: string) => new Set(mesObjetsOff() ? [] : corrections.filter((c) => touche(c) && c.cle.startsWith(`bat:${secteur}:`)).map((c) => Number(c.cle.split(':')[2])))
export const deplaces = (secteur: string, prefixe: 'bat' | 'route') => mesObjetsOff() ? [] : corrections.filter((c) => !c.supprime && touche(c) && c.cle.startsWith(`${prefixe}:${secteur}:`)).map((c) => ({ n: Number(c.cle.split(':')[2]), c }))

// ---- objets à vous : convertis en éléments de jeu pour un secteur
type Reseau = { onRoad(x: number, z: number): boolean; onWalk(x: number, z: number): number }

export function pourSecteur(sector: Sector, net: Reseau) {
  const trees: Tree[] = [], props: Prop[] = [], cars: Car[] = [], lamps: Lamp[] = []
  if (mesObjetsOff() || editeurOn()) return { trees, props, cars, lamps } // en éditeur, l'éditeur les dessine lui-même
  for (const o of liste) {
    if (o.q || !dans(sector, o)) continue
    const y = surfaceAt(sector, o.x, o.z) + (net.onRoad(o.x, o.z) ? ROAD : net.onWalk(o.x, o.z))
    if (o.type === 'arbre') trees.push({ x: o.x, y, z: o.z, size: o.taille, kind: o.variante, turn: o.angle })
    else if (o.type === 'voiture') cars.push({ x: o.x, y, z: o.z, angle: o.angle, color: o.couleur })
    else if (o.type === 'lampadaire') lamps.push({ x: o.x, y, z: o.z, angle: o.angle, real: false })
    else props.push({ x: o.x, y, z: o.z, angle: o.angle, kind: o.type })
  }
  return { trees, props, cars, lamps }
}

// Collision des lampadaires (les autres types passent par solids()).
export const obstaclesLampadaires = (sector: Sector): Array<[number, number, number]> =>
  mesObjetsOff() || editeurOn() ? [] : liste.filter((o) => o.type === 'lampadaire' && dans(sector, o)).map((o) => [o.x, o.z, 0.15])

// ---- pièces : boîtes, vitres, disques… de tous les maillages d'un secteur (fenêtres, volets, cheminées, clôtures, murets, bornes…)
export type Piece = { cle: string; genre: string; b: Box; base: Box }
const GENRES = ['boxes', 'glass', 'discs', 'rounds', 'blobs'] as const
const piecesCorrigees = (secteur: string) => new Map((mesObjetsOff() ? [] : corrections).filter((c) => c.cle.startsWith(`piece:${secteur}:`)).map((c) => [c.cle, c]))

// une pièce avec sa correction (déplacée, tournée, agrandie, recolorée)
export const pieceCorrigee = (base: Box, c?: Correction): Box => !c ? base : [c.x ?? base[0], c.y ?? base[1], c.z ?? base[2], base[3] * (c.echelle ?? 1), base[4] * (c.echelle ?? 1), base[5] * (c.echelle ?? 1), c.angle ?? base[6], c.couleur ?? base[7]]

function piecesDe(mesh: Mesh, secteur: string, par: Map<string, Correction>, prefixe: string): Piece[] {
  const out: Piece[] = [], vus = new Map<string, number>()
  for (const genre of GENRES) for (const base of mesh[genre] ?? []) {
    const k = `piece:${secteur}:${prefixe}${genre}:${Math.round(base[0] * 10)}:${Math.round(base[1] * 10)}:${Math.round(base[2] * 10)}`
    const n = vus.get(k) ?? 0
    vus.set(k, n + 1)
    const cle = n ? `${k}#${n}` : k, c = par.get(cle)
    if (c?.supprime || c?.q) continue
    out.push({ cle, genre: prefixe + genre, b: pieceCorrigee(base, c), base })
  }
  return mesh.own ? [...out, ...piecesDe(mesh.own, secteur, par, prefixe + 'own.')] : out
}
// toutes les pièces visibles d'un maillage, corrections appliquées
export const pieces = (mesh: Mesh, secteur: string) => piecesDe(mesh, secteur, piecesCorrigees(secteur), '')

function refaire(mesh: Mesh, ps: Piece[], prefixe: string): Mesh {
  const tri = (g: string) => ps.filter((p) => p.genre === prefixe + g).map((p) => p.b)
  return { ...mesh, boxes: tri('boxes'), glass: tri('glass'), discs: tri('discs'), rounds: mesh.rounds && tri('rounds'), blobs: mesh.blobs && tri('blobs'), own: mesh.own && refaire(mesh.own, ps, prefixe + 'own.') }
}
// le maillage tel qu'il doit être dessiné (le maillage d'origine n'est jamais modifié)
export function maillage(mesh: Mesh, secteur: string): Mesh {
  const par = piecesCorrigees(secteur)
  return par.size ? refaire(mesh, piecesDe(mesh, secteur, par, ''), '') : mesh
}

// ---- enseignes de rue et de commerce
type Enseigne = { x: number; y: number; z: number; angle: number; text: string }
export const cleEnseigne = (secteur: string, s: Enseigne) => `enseigne:${secteur}:${Math.round(s.x * 10)}:${Math.round(s.z * 10)}:${s.text}`
export function enseignes<T extends Enseigne>(secteur: string, signs: T[]): Array<{ cle: string; s: T; base: T }> {
  const par = new Map((mesObjetsOff() ? [] : corrections).filter((c) => c.cle.startsWith(`enseigne:${secteur}:`)).map((c) => [c.cle, c]))
  const out: Array<{ cle: string; s: T; base: T }> = []
  for (const base of signs) {
    const cle = cleEnseigne(secteur, base), c = par.get(cle)
    if (c?.supprime) continue
    out.push({ cle, base, s: c ? { ...base, x: c.x ?? base.x, z: c.z ?? base.z, y: c.y ?? base.y, angle: c.angle ?? base.angle } : base })
  }
  return out
}

// ---- éléments inclinés (rotation complète) : cachés dans leur secteur, redessinés à part par constructions.ts
export type Incline = { cle: string; genre: 'objet' | 'piece'; type: string; x: number; y: number; z: number; q: number[]; taille: number; variante: number; couleur: string; dim: number[]; nature: string }
const TYPES_OBJETS = ['arbre', 'haie', 'jardiniere', 'banc', 'poubelle', 'voiture', 'lampadaire']
export function inclines(): Incline[] {
  if (mesObjetsOff()) return []
  const out: Incline[] = []
  for (const o of liste) if (o.q) out.push({ cle: `mien:${o.id}`, genre: 'objet', type: o.type, x: o.x, y: o.y ?? 0, z: o.z, q: o.q, taille: o.taille, variante: o.variante, couleur: o.couleur, dim: [], nature: '' })
  for (const c of corrections) {
    if (!c.q || c.supprime || c.x === undefined || c.z === undefined) continue
    if (c.cle.startsWith('piece:')) out.push({ cle: c.cle, genre: 'piece', type: 'piece', x: c.x, y: c.y ?? 0, z: c.z, q: c.q, taille: c.echelle ?? 1, variante: 0, couleur: c.couleur ?? '#ffffff', dim: c.dim ?? [1, 1, 1], nature: c.genre ?? 'boxes' })
    else if (TYPES_OBJETS.includes(c.type)) out.push({ cle: c.cle, genre: 'objet', type: c.type, x: c.x, y: c.y ?? 0, z: c.z, q: c.q, taille: c.taille ?? 1, variante: c.variante ?? 0, couleur: c.couleur ?? '#c8ccd0', dim: [], nature: '' })
  }
  return out
}

// ---- voies masquées (numéro de voie dans le secteur)
export const routesMasquees = (secteur: string) => new Set(mesObjetsOff() ? [] : corrections.filter((c) => touche(c) && c.cle.startsWith(`route:${secteur}:`)).map((c) => Number(c.cle.split(':')[2])))

// ---- monuments (un ensemble entier : beffroi, basilique, château…)
export const correctionsMonuments = () => mesObjetsOff() ? [] : corrections.filter((c) => c.cle.startsWith('monument:') || c.cle.startsWith('mur:'))
