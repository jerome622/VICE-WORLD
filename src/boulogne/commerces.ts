// Commerces documentés des remparts (agent « commerces »). Rien d'inventé : chaque entrée cite sa référence.
// Références, dates et fiabilité : docs/chantier-remparts/commerces/JOURNAL.md et SOURCES.md.
// Un commerce connu par OSM seul n'est PAS redessiné ici : urbain.ts lui pose déjà une enseigne sobre à son nom.
import * as THREE from 'three'
import { heightAt, type Sector } from './data.ts'
import { rempartsOff } from './remparts.ts'

// façade côté rue [ax, az, bx, bz] : « dehors » = (dz, -dx) ; u part du bout DROIT quand on la regarde
type Front = [number, number, number, number]
const MAIRIE: Front = [650, 109.3, 645.1, 116.5], TABAC: Front = [646.3, 106.6, 650, 109.3], BEFFROI: Front = [635.5, 99.2, 640, 102.3]
const PLACE: Front = [685.6, 118.6, 691.6, 113.5], PHARMACIE: Front = [695.7, 92.4, 689.5, 84.8], MINIREVES: Front = [701.2, 99.4, 704.4, 96.7]
const ANNONCIADES: Front = [625.2, 55.7, 620.7, 49.2], HAIR: Front = [612.8, 37.6, 606.4, 28.2], SWAN: Front = [727.5, 68.2, 729.1, 66.2]
const GALERIE: Front = [736.9, 55.4, 739.2, 52.3], HAUTE_VILLE: Front = [778, 0.1, 788.2, -8.7], PIETON: Front = [709.2, 79.6, 704.5, 84], FONTAINE: Front = [799.1, -30.5, 796.9, -28.5]

// enseignes automatiques (urbain.ts) remplacées par les vraies : position de leur centre [x, z]
const REPLACED: Record<string, Array<[number, number]>> = {
  '1203_14141': [[645.1, 105.5], [638.8, 101.2], [695.4, 116.4], [698, 90.9], [702.6, 97.9], [622, 51.4], [608, 22.6], [728.2, 67]],
}

function edge([ax, az, bx, bz]: Front) {
  const length = Math.hypot(bx - ax, bz - az), dx = (bx - ax) / length, dz = (bz - az) / length
  return { length, angle: Math.atan2(-dz, dx), at: (u: number, out: number) => ({ x: ax + dx * u + dz * out, z: az + dz * u - dx * out }) }
}

// tables de terrasse [façade, u, dehors, chaises]
const TERRACES: Array<[Front, number, number, 'noir' | 'alu']> = [
  ...[1.2, 3.1, 5, 6.9].flatMap((u): Array<[Front, number, number, 'noir']> => [[MAIRIE, u, 1.5, 'noir'], [MAIRIE, u + 0.3, 3, 'noir']]),
  [BEFFROI, 1, 1, 'alu'], [BEFFROI, 2.5, 1.1, 'alu'],
  ...[4.6, 6.2].flatMap((u): Array<[Front, number, number, 'noir']> => [[PLACE, u, 1.1, 'noir'], [PLACE, u + 0.4, 2.5, 'noir']]),
]
const POTS: Array<[Front, number, number]> = [[MAIRIE, 2.2, 3.9], [MAIRIE, 5.9, 3.9], [MAIRIE, 8.3, 2.2]]
const STANDS: Array<[Front, number, number]> = [[MINIREVES, 0.7, 0.7], [MINIREVES, 3.3, 0.7], [GALERIE, 1, 0.55], [PIETON, 5.6, 1], [PLACE, 3.4, 3.4]]

export const commerceObstacles = (sector: string): Array<[number, number, number]> => {
  if (sector !== '1203_14141' || rempartsOff()) return []
  const spot = (f: Front, u: number, out: number, r: number): [number, number, number] => { const q = edge(f).at(u, out); return [q.x, q.z, r] }
  return [...TERRACES.map(([f, u, out]) => spot(f, u, out, 0.4)), ...POTS.map(([f, u, out]) => spot(f, u, out, 0.3)), ...STANDS.map(([f, u, out]) => spot(f, u, out, 0.25))]
}

type Draw = (c: CanvasRenderingContext2D, W: number, H: number) => void
type Item = { m: THREE.Matrix4; c: string }
const UP = new THREE.Vector3(0, 1, 0)

export function commerceSigns(sector: Sector, envMap: THREE.Texture | null): THREE.Object3D[] {
  if (typeof document === 'undefined' || rempartsOff() || (sector.id !== '1203_14141' && sector.id !== '1204_14141')) return []
  const main = sector.id === '1203_14141'
  const group = new THREE.Group(), boxes: Item[] = [], rods: Item[] = [], panes: Item[] = []
  const ground = (f: Front) => { const e = edge(f), q = e.at(e.length / 2, 0.5); return heightAt(sector, q.x, q.z) }
  const here = (f: Front, u: number, out: number) => { const q = edge(f).at(u, out); return heightAt(sector, q.x, q.z) + 0.04 }
  // plaqué au mur : passer devant les encadrements dessinés par les façades (saillie ~0,15 m)
  const proud = (out: number) => out < 0.2 ? out + 0.09 : out
  const box = (f: Front, u: number, y: number, out: number, w: number, h: number, d: number, c: string, list = boxes, g = ground(f)) => {
    const e = edge(f), q = e.at(u, proud(out))
    list.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(q.x, g + y, q.z), new THREE.Quaternion().setFromAxisAngle(UP, e.angle), new THREE.Vector3(w, h, d)), c })
  }
  // panneau écrit ; turn = PI : face à la rue, PI/2 : en potence (deux faces écrites, jamais en miroir)
  const board = (f: Front, u: number, y: number, out: number, w: number, h: number, draw: Draw, turn = Math.PI, g = ground(f)) => {
    const canvas = document.createElement('canvas')
    canvas.width = Math.min(1024, Math.round(w * 256))
    canvas.height = Math.round(canvas.width * h / w)
    const c = canvas.getContext('2d')!
    c.textAlign = 'center'; c.textBaseline = 'middle'
    draw(c, canvas.width, canvas.height)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 8
    const material = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, roughness: 0.7, emissive: '#ffffff', emissiveMap: map, emissiveIntensity: 0.12 })
    const e = edge(f), q = e.at(u, proud(out))
    for (const flip of turn === Math.PI ? [0] : [0, Math.PI]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), material), a = e.angle + turn + flip
      m.position.set(q.x + Math.sin(a) * 0.012, g + y, q.z + Math.cos(a) * 0.012)
      m.rotation.y = a
      group.add(m)
    }
  }
  // lignes : [texte, police avec taille en part de la hauteur (« .5H »), x, y]
  const text = (back: string, ink: string, lines: Array<[string, string, number, number]>): Draw => (c, W, H) => {
    c.fillStyle = back; c.fillRect(0, 0, W, H)
    c.fillStyle = ink
    for (const [label, font, x, y] of lines) { c.font = font.replace(/([\d.]+)H/, (_, k) => `${Math.round(Number(k) * H)}px`); c.fillText(label, W * x, H * y, W * 2 * Math.min(x, 1 - x, 0.48)) }
  }
  // store en toile : pan incliné et lambrequin
  const awning = (f: Front, from: number, to: number, top: number, depth: number, tint: string) => {
    const e = edge(f), g = ground(f), pts: number[] = [], low = g + top - 0.4
    const quad = (q: Array<[number, number, number]>) => { for (const i of [0, 1, 2, 0, 2, 3]) { const [u, y, out] = q[i]!, v = e.at(u, out); pts.push(v.x, y, v.z) } }
    quad([[from, g + top, 0.1], [to, g + top, 0.1], [to, low, depth], [from, low, depth]])
    quad([[from, low, depth], [to, low, depth], [to, low - 0.22, depth], [from, low - 0.22, depth]])
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    geometry.computeVertexNormals()
    group.add(new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: tint, roughness: 0.9, side: THREE.DoubleSide })))
  }
  const chalk = (f: Front, u: number, y: number, out: number, title: string, g = ground(f)) => board(f, u, y, out, 0.55, 0.85, (c, W, H) => {
    c.fillStyle = '#6b4a2c'; c.fillRect(0, 0, W, H)
    c.fillStyle = '#26292a'; c.fillRect(7, 7, W - 14, H - 14)
    c.fillStyle = '#e8e8e0'; c.font = `${Math.round(H * 0.11)}px "Segoe Print", cursive`; c.fillText(title, W / 2, H * 0.15, W - 18)
    for (let k = 0; k < 8; k++) c.fillRect(W * 0.18, H * (0.28 + k * 0.08), W * (0.4 + (k * 37 % 25) / 100), 2)
  }, Math.PI, g)

  if (main) {
    // Café de la Mairie — CONFIRMÉ (photo Dguendel, 03/09/2017)
    const L = edge(MAIRIE).length
    board(MAIRIE, L / 2, 6.25, 0.14, 7.6, 0.68, (c, W, H) => {
      text('#1d5a3c', '#f1e7c6', [['Goldenberg', 'bold .28H Georgia', 0.13, 0.64], ['Café de La Mairie', 'bold .56H "Old English Text MT", Georgia', 0.45, 0.54], ['ABBAYE DE', '.18H Georgia', 0.81, 0.22], ['Saint Landelin', 'bold .32H Georgia', 0.82, 0.65]])(c, W, H)
      c.fillStyle = '#a8242a'; for (const x of [0.012, 0.955]) c.fillRect(W * x, H * 0.08, W * 0.033, H * 0.84)
      c.strokeStyle = '#d9c27a'; c.lineWidth = 4; c.strokeRect(3, 3, W - 6, H - 6)
    })
    for (const u of [1.3, 3.4, 5.4, 7.4]) { box(MAIRIE, u, 6.8, 0.24, 0.03, 0.03, 0.4, '#1c1c1c'); box(MAIRIE, u, 6.76, 0.45, 0.14, 0.1, 0.1, '#1c1c1c') }
    awning(MAIRIE, 0.1, L - 0.1, 3.5, 1.3, '#202022')
    board(MAIRIE, L / 2, 2.99, 1.31, 5, 0.2, text('#202022', '#eeeae0', [['Café de la Mairie...', 'italic .8H Georgia', 0.25, 0.55], ['Café de la Mairie...', 'italic .8H Georgia', 0.75, 0.55]]))
    // tabac voisin sur le pan de droite — CONFIRMÉ (même photo)
    const T = edge(TABAC).length
    board(TABAC, T / 2, 3.45, 0.13, T - 0.15, 0.75, text('#1b1c1d', '#d8d8d2', [['GOLDENBERG', '.4H system-ui', 0.55, 0.52], ['✿', '.8H Georgia', 0.1, 0.5]]))
    for (const u of [0.1, T - 0.1]) box(TABAC, u, 1.55, 0.07, 0.12, 3.1, 0.08, '#1b1c1d')

    // La Table du Beffroi — CONFIRMÉ (photo Dguendel, 03/09/2017)
    const blue = '#253f7e'
    for (const u of [0.95, 2.35, 3.65, 4.55]) box(BEFFROI, u, 1.55, 0.09, 0.16, 3.1, 0.1, blue)
    box(BEFFROI, 2.75, 0.2, 0.09, 3.7, 0.4, 0.1, blue)
    box(BEFFROI, 2.75, 2.62, 0.09, 3.7, 0.12, 0.1, blue)
    box(BEFFROI, 4.1, 1.45, 0.07, 0.85, 2.9, 0.02, '#16223f') // porte d'immeuble
    box(BEFFROI, 2.3, 1.5, 0.06, 2.6, 2.2, 0.02, '#ffffff', panes)
    box(BEFFROI, 2.75, 3.8, 0.1, 3.9, 1.2, 0.14, blue)
    board(BEFFROI, 2.75, 3.82, 0.18, 3.4, 0.7, text(blue, '#f2f0e6', [['La Table du Beffroi', '.52H "Segoe Print", cursive', 0.5, 0.52]]))
    awning(BEFFROI, 0.9, 4.6, 3.15, 0.65, blue)
    board(BEFFROI, 2.75, 2.64, 0.66, 3.7, 0.2, text(blue, '#f2f0e6', [['Brasserie', '.75H "Segoe Print", cursive', 0.14, 0.52], ['Bar', '.75H "Segoe Print", cursive', 0.88, 0.52]]))
    chalk(BEFFROI, 3.62, 1.6, 0.17, 'Carte'); chalk(BEFFROI, 0.62, 1.65, 0.17, 'Plats')

    // La Place, restaurant brasserie crêpes — CONFIRMÉ (photo Dguendel, 03/09/2017)
    const P = edge(PLACE).length
    box(PLACE, P / 2, 3.75, 0.08, P - 0.1, 0.75, 0.08, '#e9e7e0')
    board(PLACE, P / 2, 3.14, 0.14, P - 0.2, 0.42, text('#1d1b1c', '#eee9dc', [['Restaurant  Brasserie', 'italic .66H Georgia', 0.5, 0.55], ['Crêpes', 'italic .66H Georgia', 0.1, 0.55]]))
    box(PLACE, P / 2, 3.38, 0.13, P - 0.2, 0.05, 0.1, '#a3302c')
    awning(PLACE, 3.9, P - 0.1, 2.9, 2.9, '#232224')
    for (const u of [4, P - 0.2]) box(PLACE, u, 1.25, 2.86, 0.07, 2.5, 0.07, '#e8e8e4')
    for (let u = 4; u < P - 0.2; u += 0.42) box(PLACE, u + 0.2, 0.5, 3.3, 0.38, 0.9, 0.05, '#9a9c9c', boxes, here(PLACE, u, 3.3)) // claustra gris
    chalk(PLACE, 3.4, 0.5, 3.4, 'Menu', here(PLACE, 3.4, 3.4))

    // Pharmacie de l'Hôtel de Ville — CONFIRMÉ (photo Dguendel, 03/09/2017)
    const Ph = edge(PHARMACIE).length, bottle = '#1f5a46', cream = '#ece6d2'
    board(PHARMACIE, Ph / 2, 3.35, 0.14, Ph - 0.2, 0.6, text(cream, bottle, [["Pharmacie de l'Hôtel de Ville", '.74H Georgia', 0.5, 0.55]]))
    box(PHARMACIE, Ph / 2, 3.75, 0.2, Ph, 0.14, 0.34, bottle)
    for (const u of [0.1, 1.7, 3.4, 5.6, 7.6, Ph - 0.1]) box(PHARMACIE, u, 1.5, 0.09, 0.14, 3, 0.1, cream)
    for (const u of [1.8, 3.3]) box(PHARMACIE, u, 1.5, 0.1, 0.05, 3, 0.1, bottle)
    board(PHARMACIE, 2.55, 1.85, 0.16, 1.05, 1.05, (c, W) => {
      const m = W / 2
      c.fillStyle = bottle; c.beginPath(); c.arc(m, m, m - 2, 0, 7); c.fill()
      c.strokeStyle = cream; c.lineWidth = W * 0.045
      c.beginPath(); c.moveTo(m, W * 0.84); c.lineTo(m, W * 0.4); c.stroke()
      c.beginPath(); c.moveTo(W * 0.2, W * 0.28); c.quadraticCurveTo(m, W * 0.64, W * 0.8, W * 0.28); c.closePath(); c.stroke() // coupe
      c.beginPath(); c.moveTo(m, W * 0.72); c.bezierCurveTo(W * 0.78, W * 0.62, W * 0.2, W * 0.52, W * 0.62, W * 0.16); c.stroke() // serpent
    })
    board(PHARMACIE, 0.15, 5.1, 0.75, 0.9, 0.9, (c, W) => {
      const k = W / 3
      for (const [inset, tone] of [[0, '#2fae55'], [0.12, '#0f3d22'], [0.24, '#4ee07a']] as const) { const d = inset * k; c.fillStyle = tone; c.fillRect(k + d, d, k - 2 * d, W - 2 * d); c.fillRect(d, k + d, W - 2 * d, k - 2 * d) }
    }, Math.PI / 2)
    box(PHARMACIE, 0.15, 5.1, 0.17, 0.05, 0.05, 0.34, '#222222')

    // Minirêves, cadeaux-bijoux — CONFIRMÉ (photos Txllxt TxllxT 05/06/2010 et Dguendel 03/09/2017)
    const M = edge(MINIREVES).length
    awning(MINIREVES, 0.1, M - 0.1, 3.05, 1.15, '#1d2f5c')
    box(MINIREVES, M / 2, 3.15, 0.08, M - 0.1, 0.12, 0.08, '#2f8fb0')
    box(MINIREVES, M - 0.4, 4.25, 0.55, 0.03, 0.03, 1.1, '#232323')
    board(MINIREVES, M - 0.4, 3.9, 0.6, 1.05, 0.62, text('#4a4f55', '#f0f0ea', [['Minirêves', 'italic .42H Georgia', 0.5, 0.36], ['cadeaux – bijoux', 'italic .2H Georgia', 0.5, 0.76]]), Math.PI / 2)
    for (const u of [0.7, 3.3]) { // tourniquets de cartes postales
      const g = here(MINIREVES, u, 0.7)
      box(MINIREVES, u, 0.8, 0.7, 0.05, 1.6, 0.05, '#33363a', boxes, g)
      for (let row = 0; row < 5; row++) [[0, 0.16], [0, -0.16], [0.16, 0], [-0.16, 0]].forEach(([du, dz], side) => box(MINIREVES, u + du!, 0.55 + row * 0.21, 0.7 + dz!, du ? 0.02 : 0.24, 0.17, du ? 0.24 : 0.02, ['#c9d6e2', '#d8c9a4', '#9fb7c8', '#e6e2d6'][(row + side) % 4]!, boxes, g))
    }

    // Les Annonciades — CONFIRMÉ (photo Dguendel « Place de la Résistance », 03/09/2017)
    const A = edge(ANNONCIADES).length
    board(ANNONCIADES, A / 2, 3.55, 0.14, A - 0.2, 0.7, text('#6f716f', '#f4f2ec', [['BRASSERIE', 'bold .32H system-ui', 0.13, 0.55], ['Les Annonciades', 'italic .6H Georgia', 0.5, 0.55], ['PIZZERIA', 'bold .32H system-ui', 0.87, 0.55]]))
    awning(ANNONCIADES, 0.1, A - 0.1, 3.15, 0.8, '#dcdad4')
    board(ANNONCIADES, A / 2, 2.64, 0.81, A - 0.5, 0.2, text('#dcdad4', '#4a4a48', [['BRASSERIE · BAR · PIZZERIA', '.8H system-ui', 0.5, 0.55]]))

    // Un Courant d'Hair, coiffeur — aspect CONFIRMÉ (photo Dguendel « Rue Saint-Jean », 03/09/2017), pan PROBABLE
    const H = edge(HAIR).length, grey = '#77797a'
    board(HAIR, H - 2.4, 3.4, 0.14, 4.4, 0.65, text(grey, '#f4f4f0', [["Un Courant d'Hair", 'italic .66H Georgia', 0.5, 0.55]]))
    box(HAIR, H - 2.4, 1.6, 0.06, 3.9, 2.4, 0.02, '#ffffff', panes)
    for (const u of [H - 4.4, H - 0.4]) box(HAIR, u, 1.55, 0.08, 0.14, 3.1, 0.09, '#2c2d2e')
    board(HAIR, H - 2.4, 2.35, 0.09, 2.2, 0.55, text('#3a3d40', '#f0f0ec', [['Artisan', 'italic .42H Georgia', 0.42, 0.3], ['Coiffeur', 'italic .42H Georgia', 0.58, 0.74]]))
    board(HAIR, H - 0.15, 3.9, 0.55, 0.7, 0.95, text(grey, '#f4f4f0', [['Un Courant', 'italic .13H Georgia', 0.5, 0.2], ["d'HAIR", 'bold .16H Georgia', 0.5, 0.4], ['Coiffure', '.1H system-ui', 0.5, 0.68]]), Math.PI / 2)

    // Le Swan : potence verte — CONFIRMÉ (photo ekstijn, 23/10/2015)
    box(SWAN, 1.3, 4.2, 0.5, 0.03, 0.03, 1, '#232323')
    board(SWAN, 1.3, 3.8, 0.55, 0.95, 0.7, text('#1f4a35', '#e8e2c8', [['Swan', 'bold .48H "Old English Text MT", Georgia', 0.5, 0.42], ['restaurant', 'italic .17H Georgia', 0.5, 0.8]]), Math.PI / 2)

    // Galerie d'art : chevalet « exposition du mois » — CONFIRMÉ (photo ekstijn, 23/10/2015)
    const gg = here(GALERIE, 1, 0.55)
    board(GALERIE, 1, 1.3, 0.55, 0.65, 0.55, (c, W, H) => { c.fillStyle = '#ecebe5'; c.fillRect(0, 0, W, H); c.fillStyle = '#55524a'; c.fillRect(W * 0.32, H * 0.14, W * 0.36, H * 0.72) }, Math.PI, gg)
    board(GALERIE, 1, 0.8, 0.55, 0.85, 0.42, text('#d9dad6', '#8a6c1c', [['EXPOSITION', 'bold .4H system-ui', 0.5, 0.34], ['du mois', '.3H system-ui', 0.5, 0.76]]), Math.PI, gg)
    board(GALERIE, 1, 0.32, 0.55, 0.7, 0.5, text('#ecebe5', '#2a2a26', [['OUVERT TOUS', 'bold .2H system-ui', 0.5, 0.36], ['LES JOURS', 'bold .2H system-ui', 0.5, 0.66]]), Math.PI, gg)

    // panneau « zone piétonne » au bas de la rue de Lille — aspect CONFIRMÉ (Dguendel 2017), position ESTIMÉE
    const pg = here(PIETON, 5.6, 1)
    box(PIETON, 5.6, 1.1, 0.98, 0.07, 2.2, 0.03, '#4a4d50', boxes, pg)
    board(PIETON, 5.6, 2.55, 1, 0.75, 1.15, (c, W, H) => {
      c.fillStyle = '#f2f4f4'; c.fillRect(0, 0, W, H)
      c.fillStyle = '#16355e'; c.fillRect(0, 0, W, H * 0.2)
      c.fillStyle = '#ffffff'; c.font = `bold ${W * 0.13}px system-ui`; c.fillText('ZONE', W / 2, H * 0.055); c.fillText('PIÉTONNE', W / 2, H * 0.145)
      c.fillStyle = '#22262a'; c.font = `bold ${W * 0.07}px system-ui`
      c.fillText('LES RIVERAINS', W * 0.5, H * 0.26); c.fillText('LES LIVRAISONS', W * 0.58, H * 0.58)
      c.font = `${W * 0.055}px system-ui`; c.fillText('sont autorisés à circuler', W * 0.5, H * 0.31); c.fillText('sont autorisées', W * 0.6, H * 0.64)
      const disc = (x: number, y: number, fill: string) => { c.fillStyle = fill; c.strokeStyle = '#c4262c'; c.lineWidth = W * 0.03; c.beginPath(); c.arc(x, y, W * 0.09, 0, 7); c.fill(); c.stroke() }
      disc(W * 0.8, H * 0.43, '#ffffff'); disc(W * 0.18, H * 0.64, '#1d4f9c')
      c.fillStyle = '#9fd0ee'; c.fillRect(0, H * 0.8, W, H * 0.2)
      c.fillStyle = '#16355e'; c.font = `bold ${W * 0.08}px system-ui`; c.fillText('VITESSE LIMITÉE', W / 2, H * 0.865); c.fillText('à 15 km/h', W / 2, H * 0.945)
    }, Math.PI, pg)
  } else {
    // potence verticale « RESTAURANT » — aspect CONFIRMÉ (Txllxt TxllxT 2010), rattachement à « Haute-Ville » PROBABLE
    for (const y of [3.75, 6.15]) box(HAUTE_VILLE, 3, y, 0.45, 0.04, 0.04, 0.9, '#232323')
    board(HAUTE_VILLE, 3, 4.95, 0.62, 0.55, 2.3, (c, W, H) => {
      c.fillStyle = '#5a1f22'; c.fillRect(0, 0, W, H)
      c.fillStyle = '#ece4cc'; c.fillRect(W * 0.12, H * 0.03, W * 0.76, H * 0.94)
      c.fillStyle = '#5a1f22'; c.font = `bold ${H * 0.072}px Georgia`
      Array.from('RESTAURANT').forEach((letter, i) => c.fillText(letter, W / 2, H * (0.09 + i * 0.091)))
    }, Math.PI / 2)
    // fontaine adossée au mur du jardin de la basilique — aspect CONFIRMÉ (Street View juin 2025 : niche à coquille, mascaron, vasque ronde), position ESTIMÉE sur le point OSM
    const stone = '#c9c3b0', dark = '#b4ad99', F = 3
    box(FONTAINE, F / 2, 1.75, 0.3, 2.3, 3.5, 0.6, stone)
    for (let y = 0.3; y < 3.4; y += 0.38) box(FONTAINE, F / 2, y, 0.62, 2.34, 0.05, 0.06, dark) // assises
    box(FONTAINE, F / 2, 3.58, 0.34, 2.6, 0.16, 0.74, stone) // corniche
    box(FONTAINE, F / 2, 1.2, 0.62, 0.95, 1.7, 0.08, '#8f8977') // fond de niche
    for (const [w, y] of [[1.0, 2.15], [0.78, 2.28], [0.52, 2.4]] as const) box(FONTAINE, F / 2, y, 0.64, w, 0.13, 0.1, '#d4cebb') // coquille
    box(FONTAINE, F / 2, 1.0, 0.68, 0.24, 0.5, 0.14, '#b9b2a0') // mascaron et jet
    box(FONTAINE, F / 2, 0.38, 0.74, 0.14, 0.16, 0.3, '#a9a291') // bec
    const q = edge(FONTAINE).at(F / 2, 1.15), gy = here(FONTAINE, F / 2, 1.15)
    const basin = (r: number, h: number, y: number, c: string) => rods.push({ m: new THREE.Matrix4().compose(new THREE.Vector3(q.x, gy + y, q.z), new THREE.Quaternion(), new THREE.Vector3(r, h, r)), c })
    basin(0.78, 0.56, 0.28, '#cbc5b4'); basin(0.66, 0.04, 0.55, '#61808a'); basin(0.82, 0.08, 0.04, '#bdb7a5')
  }

  // terrasses : table carrée et deux chaises ; pots verts à palmes
  for (const [f, u, out, kind] of main ? TERRACES : []) {
    const g = here(f, u, out), tone = kind === 'noir' ? '#262628' : '#9a9ea2'
    const put = (du: number, y: number, o: number, w: number, h: number, d: number, c = tone) => box(f, u + du, y, out + o, w, h, d, c, boxes, g)
    put(0, 0.74, 0, 0.6, 0.04, 0.6, kind === 'noir' ? '#4a4642' : '#b99a5c'); put(0, 0.37, 0, 0.06, 0.73, 0.06); put(0, 0.02, 0, 0.38, 0.04, 0.38)
    for (const s of [-1, 1]) {
      put(s * 0.55, 0.45, 0, 0.4, 0.05, 0.4); put(s * 0.74, 0.7, 0, 0.04, 0.46, 0.4)
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) put(s * 0.55 + a * 0.17, 0.22, b * 0.17, 0.035, 0.44, 0.035)
        put(s * 0.57, 0.65, a * 0.19, 0.34, 0.035, 0.04)
      }
    }
  }
  for (const [f, u, out] of main ? POTS : []) {
    const g = here(f, u, out), q = edge(f).at(u, out), at = (y: number) => new THREE.Vector3(q.x, g + y, q.z)
    rods.push({ m: new THREE.Matrix4().compose(at(0.45), new THREE.Quaternion(), new THREE.Vector3(0.21, 0.9, 0.21)), c: '#7fbf2e' })
    rods.push({ m: new THREE.Matrix4().compose(at(1.05), new THREE.Quaternion(), new THREE.Vector3(0.05, 0.35, 0.05)), c: '#6a5236' })
    for (let k = 0; k < 11; k++) {
      const turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, k * 2.4, 0.45 + (k % 3) * 0.3, 'YXZ'))
      boxes.push({ m: new THREE.Matrix4().compose(at(1.22).add(new THREE.Vector3(0, 0.3, 0).applyQuaternion(turn)), turn, new THREE.Vector3(0.07, 0.62, 0.012)), c: k % 2 ? '#4f7a34' : '#66903f' })
    }
  }

  const add = (list: Item[], geometry: THREE.BufferGeometry, material: THREE.Material) => {
    if (!list.length) return
    const mesh = new THREE.InstancedMesh(geometry, material, list.length), colour = new THREE.Color()
    list.forEach((item, i) => { mesh.setMatrixAt(i, item.m); mesh.setColorAt(i, colour.set(item.c)) })
    mesh.computeBoundingSphere()
    group.add(mesh)
  }
  add(boxes, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.7 }))
  add(rods, new THREE.CylinderGeometry(1, 0.8, 1, 14), new THREE.MeshStandardMaterial({ roughness: 0.5 }))
  add(panes, new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: '#33444f', roughness: 0.08, metalness: 0.8, envMap, envMapIntensity: 1.4 }))

  // retire les enseignes automatiques doublées (déjà dans le secteur quand le groupe y est ajouté)
  group.addEventListener('added', () => dropAutoSigns(group.parent!, REPLACED[sector.id] ?? []))
  return [group]
}

// les enseignes automatiques de hd.ts forment un seul maillage (planche de 2048 px), 6 sommets par face écrite
function dropAutoSigns(root: THREE.Object3D, gone: Array<[number, number]>) {
  for (const child of root.children) {
    const mesh = child as THREE.Mesh, map = (mesh.material as THREE.MeshStandardMaterial | undefined)?.map
    if (!mesh.isMesh || (map?.image as { width?: number } | undefined)?.width !== 2048) continue
    const p = mesh.geometry.getAttribute('position') as THREE.BufferAttribute
    for (let i = 0; i + 5 < p.count; i += 6) {
      let x = 0, z = 0
      for (let k = 0; k < 6; k++) { x += p.getX(i + k) / 6; z += p.getZ(i + k) / 6 }
      if (gone.some(([gx, gz]) => Math.hypot(gx - x, gz - z) < 0.25)) for (let k = 0; k < 6; k++) p.setXYZ(i + k, x, -999, z)
    }
    p.needsUpdate = true
  }
}
