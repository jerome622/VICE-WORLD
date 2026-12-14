// Couche ferroviaire HISTORIQUE (anciennes emprises), indépendante du réseau actuel (rails.ts) : son propre groupe, ses propres données
// (public/data/boulogne/rails-historique.json, produit par tools/boulogne/rails-historique.mjs), cachée par défaut.
// Ce sont des voies OpenStreetMap désaffectées ou abandonnées. Aucun rail n'est dessiné : sur la photo aérienne actuelle aucun rail n'est visible à ces emplacements.
// Chaque voie devient une bande de terre et de ballast envahie d'herbe, posée sur le relief (hauteur prise à 5 largeurs de la bande, donc pas de flottement sur les talus) ;
// un pont désaffecté garde son tablier sans rails. Rien n'est construit pour les ouvrages et aiguillages non localisés.
import * as THREE from 'three'
import { night } from './graphismes'

type VoieH = { id: number; s: string; b: number; u?: number; t?: number; ns: number[]; pts: number[]; cert: string; commune: string }
type Dense = { x: number; z: number; s: number }
const PAS = 3 // espacement des stations (m)
const LARGEUR = [-2.2, -1.1, 0, 1.1, 2.2] // largeur de la bande : 4,4 m, hauteur du sol relevée en 5 points
const H = 0.04 // la bande est posée 4 cm au-dessus du sol (évite le scintillement)

function densifier(pts: number[]): Dense[] {
  const n = pts.length / 2, P = (i: number) => [pts[2 * i]!, pts[2 * i + 1]!] as const
  const dir = (i: number) => { const a = P(Math.max(0, i - 1)), b = P(Math.min(n - 1, i + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const }
  const out: Dense[] = [{ x: pts[0]!, z: pts[1]!, s: 0 }]
  let s = 0
  for (let i = 0; i + 1 < n; i++) {
    const a = P(i), b = P(i + 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-6) continue
    const ta = dir(i), tb = dir(i + 1), k = Math.max(1, Math.round(L / PAS))
    for (let j = 1; j <= k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, h00 = 2 * t3 - 3 * t2 + 1, h10 = t3 - 2 * t2 + t, h01 = -2 * t3 + 3 * t2, h11 = t3 - t2
      const x = h00 * a[0] + h10 * L * ta[0] + h01 * b[0] + h11 * L * tb[0], z = h00 * a[1] + h10 * L * ta[1] + h01 * b[1] + h11 * L * tb[1]
      const q = out[out.length - 1]!; s += Math.hypot(x - q.x, z - q.z)
      out.push({ x, z, s })
    }
  }
  return out
}

// terre, graviers et herbes ; les bords sont déchiquetés par la transparence (alphaTest)
function texEmprise() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 256
  const g = c.getContext('2d')!
  g.fillStyle = '#6f6a58'; g.fillRect(0, 0, 128, 256)
  for (let i = 0; i < 2600; i++) { const v = 70 + Math.random() * 70, r = Math.random() < 0.35; g.fillStyle = r ? `rgb(${v * 0.55},${v * 0.8},${v * 0.4})` : `rgb(${v},${v - 4},${v - 14})`; const s = 2 + Math.random() * 4; g.fillRect(Math.random() * 128, Math.random() * 256, s, s) }
  for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${60 + Math.random() * 40},${100 + Math.random() * 60},${40},0.85)`; g.beginPath(); g.ellipse(Math.random() * 128, Math.random() * 256, 4 + Math.random() * 9, 3 + Math.random() * 7, 0, 0, 7); g.fill() }
  // bords irréguliers : on efface au-delà d'une lisière qui ondule
  const id = g.getImageData(0, 0, 128, 256)
  for (let y = 0; y < 256; y++) {
    const gauche = 6 + Math.sin(y * 0.09) * 5 + Math.random() * 6, droite = 122 - Math.sin(y * 0.07 + 2) * 5 - Math.random() * 6
    for (let x = 0; x < 128; x++) if (x < gauche || x > droite) id.data[(y * 128 + x) * 4 + 3] = 0
  }
  g.putImageData(id, 0, 0)
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8
  return t
}

// tracé en pointillés gris translucide : voies dont le statut ferroviaire n'est PAS confirmé (aucune emprise, aucun rail)
function texIncertain() {
  const c = document.createElement('canvas'); c.width = 32; c.height = 64
  const g = c.getContext('2d')!
  g.fillStyle = 'rgba(40,40,40,0.8)'; g.fillRect(2, 2, 28, 40) // liseré sombre : lisible sur un sol gris
  g.fillStyle = 'rgba(190,190,190,0.8)'; g.fillRect(6, 6, 20, 32) // tiret clair, 40/64 de la période
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace
  return t
}

type Option = { incertain?: boolean }
// incertain = true : couche « statut ferroviaire non confirmé » (rails-incertain.json), indépendante de la couche des anciennes emprises
export function chargerRailsHistoriques(scene: THREE.Scene, groundAt: (x: number, z: number) => number | null, opt: Option = {}) {
  const inc = Boolean(opt.incertain)
  const groupe = new THREE.Group(); groupe.name = inc ? 'rails-statut-non-confirme' : 'rails-historiques'; groupe.visible = false
  scene.add(groupe)
  let demarre = false, actif = false, total = 0, faites = 0
  const w = window as unknown as Record<string, unknown>

  async function demarrer() {
    const data = (await (await fetch(inc ? '/data/boulogne/rails-incertain.json' : '/data/boulogne/rails-historique.json')).json()) as { voies: VoieH[] }
    const manifeste = (await (await fetch('/data/boulogne/manifest.json')).json()) as { tiles: { x: number; z: number }[] }
    const tuiles = new Set(manifeste.tiles.map((t) => `${t.x},${t.z}`))
    const existe = (x: number, z: number) => tuiles.has(`${Math.floor((x + 3250) / 500) * 500 - 3250},${Math.floor((z + 3250) / 500) * 500 - 3250}`)
    const matEmprise = new THREE.MeshStandardMaterial({ map: texEmprise(), transparent: true, alphaTest: 0.4, side: THREE.DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
    const matTrace = new THREE.MeshStandardMaterial({ color: 0x77736b, roughness: 1, metalness: 0, envMapIntensity: 0.1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })
    const matIncertain = new THREE.MeshBasicMaterial({ map: texIncertain(), transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })
    const matIncertainTunnel = matIncertain.clone(); matIncertainTunnel.color = new THREE.Color(0x8fb0e8) // tunnel : même pointillé, teinté de bleu
    const base = new Map([[matIncertain, matIncertain.color.clone()], [matIncertainTunnel, matIncertainTunnel.color.clone()]]) // couleurs de jour
    const NUIT_MIN = 0.5 // le matériau n'est pas éclairé : de nuit on baisse sa couleur de moitié au plus, sans ajouter de lumière ; le jour (night = 0) rien ne change
    const matPont = new THREE.MeshStandardMaterial({ color: 0x8c8981, roughness: 0.95, side: THREE.DoubleSide, envMapIntensity: 0.2 })
    // tronçons de 60 stations (180 m), coupés là où le jeu n'a pas de sol : chacun se construit dès que son propre sol est chargé
    const fac = (v: VoieH) => (v.u ? 0.18 : inc ? 0.7 : 1) // largeur relative de la bande
    const voies: { v: VoieH; d: Dense[]; fait: boolean }[] = []
    for (const v of data.voies) {
      let suite: Dense[] = []
      const vider = () => { if (suite.length > 1) voies.push({ v, d: suite, fait: false }); suite = [] }
      for (const p of densifier(v.pts)) {
        if (!existe(p.x, p.z)) { vider(); continue }
        suite.push(p)
        if (suite.length === 60) { const fin = suite[59]!; vider(); suite = [fin] }
      }
      vider()
    }
    total = voies.length

    const batir = (e: { v: VoieH; d: Dense[]; fait: boolean }): boolean => {
      const n = e.d.length, long = (e.d[n - 1]!.s - e.d[0]!.s) || 1
      const nx: number[] = [], nz: number[] = []
      for (let i = 0; i < n; i++) { const a = e.d[Math.max(0, i - 1)]!, b = e.d[Math.min(n - 1, i + 1)]!, l = Math.hypot(b.x - a.x, b.z - a.z) || 1; nx.push(-(b.z - a.z) / l); nz.push((b.x - a.x) / l) }
      // hauteur du sol en 5 points de la largeur
      const h: number[][] = []
      for (let i = 0; i < n; i++) {
        const p = e.d[i]!
        const ligne: number[] = []
        for (const u of LARGEUR) { const g = groundAt(p.x + nx[i]! * u * fac(e.v), p.z + nz[i]! * u * fac(e.v)); if (g === null) return false; ligne.push(g) }
        h.push(ligne)
      }
      // lissage le long de la voie (±3 stations), extrémités conservées ; pont : plan incliné entre les deux culées
      const y: number[][] = h.map((l, i) => l.map((_, k) => {
        if (e.v.b && !inc) return h[0]![2]! + (h[n - 1]![2]! - h[0]![2]!) * ((e.d[i]!.s - e.d[0]!.s) / long)
        const w0 = Math.min(1, Math.min(e.d[i]!.s - e.d[0]!.s, e.d[n - 1]!.s - e.d[i]!.s) / 9)
        let t = 0, c = 0
        for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) { const q = 1 - Math.abs(j - i) / 4; t += h[j]![k]! * q; c += q }
        return h[i]![k]! + (t / c - h[i]![k]!) * w0
      }))
      const pos: number[] = [], uv: number[] = [], idx: number[] = []
      const K = LARGEUR.length
      if (e.v.b && !inc) { // pont : dalle plane (4,4 m) avec rebords, sans rails
        const haut = (i: number) => y[i]![2]! + 0.2
        for (let i = 0; i < n; i++) { const p = e.d[i]!; for (const u of [-2.2, 2.2]) { pos.push(p.x + nx[i]! * u, haut(i), p.z + nz[i]! * u, p.x + nx[i]! * u, haut(i) - 0.9, p.z + nz[i]! * u, p.x + nx[i]! * u, haut(i) + 0.9, p.z + nz[i]! * u) } }
        for (let i = 0; i + 1 < n; i++) { const a = i * 6, b = a + 6; idx.push(a, a + 3, b, b, a + 3, b + 3, a + 1, a + 4, b + 1, b + 1, a + 4, b + 4, a, a + 1, b, b, a + 1, b + 1, a + 3, a + 4, b + 3, b + 3, a + 4, b + 4) }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals()
        const m = new THREE.Mesh(g, matPont); m.frustumCulled = false; m.userData.railHistorique = true; groupe.add(m)
        return true
      }
      for (let i = 0; i < n; i++) { const p = e.d[i]!; LARGEUR.forEach((u, k) => { const w = u * fac(e.v); pos.push(p.x + nx[i]! * w, y[i]![k]! + (inc ? 0.3 : e.v.u ? 0.08 : H), p.z + nz[i]! * w); uv.push(k / (K - 1), p.s / (inc ? 8 : 4)) }) }
      for (let i = 0; i + 1 < n; i++) for (let k = 0; k + 1 < K; k++) { const a = i * K + k, b = a + K; idx.push(a, b, a + 1, a + 1, b, b + 1) }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere()
      const m = new THREE.Mesh(g, inc ? (e.v.t ? matIncertainTunnel : matIncertain) : e.v.u ? matTrace : matEmprise); m.receiveShadow = true; m.userData.railHistorique = true; m.userData.voie = e.v.id; if (inc) { m.renderOrder = 5; const mat = m.material as THREE.MeshBasicMaterial; m.onBeforeRender = () => { mat.color.copy(base.get(mat)!).multiplyScalar(1 - (1 - NUIT_MIN) * night.value) } } groupe.add(m)
      return true
    }
    const boucle = () => {
      let reste = 0
      for (const e of voies) { if (e.fait) continue; if (batir(e)) { e.fait = true; faites++ } else reste++ }
      if (reste) setTimeout(boucle, 1500)
    }
    boucle()
  }

  // indication dans le jeu tant que la couche est affichée
  const mention = document.createElement('div')
  mention.textContent = 'Statut ferroviaire non confirmé'
  mention.style.cssText = 'position:fixed;left:50%;bottom:14px;transform:translateX(-50%);padding:6px 12px;border-radius:6px;background:rgba(10,25,35,.8);color:#fff;font:600 14px sans-serif;display:none;pointer-events:none'
  if (inc) document.body.append(mention)
  w[inc ? '__incertainGroupe' : '__histoGroupe'] = groupe // lecture seule, pour les contrôles
  w[inc ? '__incertainEtat' : '__histoEtat'] = () => ({ actif, visible: groupe.visible, voies: total, construites: faites, objets: groupe.children.length })
  return {
    activer(on: boolean) { actif = on; groupe.visible = on; mention.style.display = on ? 'block' : 'none'; if (on && !demarre) { demarre = true; demarrer().catch((e) => console.error('rails historiques', e)) } },
    actif: () => actif,
  }
}
