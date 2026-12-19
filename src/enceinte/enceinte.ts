// Enceinte énergétique : pilier (socle gris et bleu, tube cyan, pinces), panneau translucide hexagonal, faisceau et lueurs.
// Réutilisable pour les 59 km : le pilier est fusionné en 3 maillages (instanciables), le panneau est un ruban qui suit une ligne brisée.
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const ESPACEMENT = 16 // m entre deux piliers
export const HAUTEUR = 14 // m de panneau
const ECHELLE_PILIER = 0.85 // pilier de ~5,8 m : proportions de l'image de référence (pilier ≈ 40 % de la hauteur du mur)
export const CYAN = new THREE.Color('#19d8ff')

type Pose = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number }
const pose = (g: THREE.BufferGeometry, p: Pose) => {
  g.rotateX(p.rx ?? 0); g.rotateY(p.ry ?? 0); g.rotateZ(p.rz ?? 0)
  g.translate(p.x ?? 0, p.y ?? 0, p.z ?? 0)
  return g
}
const boite = (w: number, h: number, d: number, p: Pose) => pose(new THREE.BoxGeometry(w, h, d), p)
const octo = (r0: number, r1: number, h: number, p: Pose) => pose(new THREE.CylinderGeometry(r1, r0, h, 8).rotateY(Math.PI / 8), p)

// Pilier à l'origine, le mur passe par l'axe x ; les tubes et les pinces sont sur les deux faces (±z). Retourne 3 géométries fusionnées.
export function geometriesPilier() {
  const metal: THREE.BufferGeometry[] = [], bleu: THREE.BufferGeometry[] = [], lumiere: THREE.BufferGeometry[] = []
  // socle : deux étages octogonaux
  metal.push(octo(1.95, 1.7, 0.5, { y: 0.25 }), octo(1.55, 1.25, 0.55, { y: 0.775 }), octo(1.05, 0.95, 0.6, { y: 1.35 }))
  // quatre pieds en biseau, plaque bleue dessus, fente cyan à l'extrémité
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a)
    const pied = (g: THREE.BufferGeometry) => g.rotateY(-a)
    metal.push(pose(pied(new THREE.BoxGeometry(1.5, 0.5, 0.9).rotateZ(0.0).translate(0, 0, 0)), { x: c * 1.55, y: 0.5, z: s * 1.55 }))
    bleu.push(pose(pied(new THREE.BoxGeometry(1.0, 0.08, 0.7).translate(-0.1, 0.29, 0)), { x: c * 1.55, y: 0.5, z: s * 1.55 }))
    lumiere.push(pose(pied(new THREE.BoxGeometry(0.06, 0.1, 0.55).translate(0.76, 0.05, 0)), { x: c * 1.55, y: 0.5, z: s * 1.55 }))
  }
  // fûts : octogone sombre, plaques bleues sur les côtés du mur, tube central sur les deux faces
  metal.push(octo(0.88, 0.82, 3.3, { y: 3.3 }))
  bleu.push(boite(0.1, 2.1, 0.75, { x: 0.86, y: 3.0 }), boite(0.1, 2.1, 0.75, { x: -0.86, y: 3.0 }), boite(0.1, 0.55, 0.9, { x: 0.86, y: 4.35 }), boite(0.1, 0.55, 0.9, { x: -0.86, y: 4.35 }))
  for (const sz of [1, -1]) {
    metal.push(boite(0.62, 3.0, 0.12, { y: 3.3, z: sz * 0.78 }))
    lumiere.push(pose(new THREE.CylinderGeometry(0.2, 0.2, 2.7, 14), { y: 3.3, z: sz * 0.86 }))
    lumiere.push(boite(0.75, 0.09, 0.08, { y: 2.0, z: sz * 1.0 }), boite(0.75, 0.09, 0.08, { y: 1.35, z: sz * 1.02 }))
    metal.push(boite(0.8, 0.12, 0.18, { y: 4.85, z: sz * 0.85 }), boite(0.8, 0.12, 0.18, { y: 1.78, z: sz * 0.85 }))
  }
  for (const sx of [1, -1]) lumiere.push(boite(0.07, 0.6, 0.12, { x: sx * 0.93, y: 3.3 }))
  // collier, émetteur, pinces
  metal.push(boite(1.75, 0.5, 1.75, { y: 5.15 }), pose(new THREE.CylinderGeometry(0.58, 0.58, 0.14, 20), { y: 5.5 }))
  lumiere.push(pose(new THREE.CylinderGeometry(0.46, 0.46, 0.22, 20), { y: 5.62 }), boite(0.8, 0.08, 0.06, { y: 5.15, z: 0.9 }), boite(0.8, 0.08, 0.06, { y: 5.15, z: -0.9 }))
  for (const sz of [1, -1]) {
    metal.push(pose(new THREE.BoxGeometry(0.75, 1.9, 0.42).translate(0, 0.95, 0), { y: 5.35, z: sz * 0.78, rx: sz * 0.2 }))
    bleu.push(pose(new THREE.BoxGeometry(0.62, 1.1, 0.08).translate(0, 0.55, 0), { y: 5.35, z: sz * 0.54, rx: sz * 0.2 }))
    lumiere.push(pose(new THREE.BoxGeometry(0.12, 0.8, 0.06).translate(0, 0.5, 0), { y: 6.2, z: sz * 1.0, rx: sz * 0.2 }))
  }
  const fusion = (l: THREE.BufferGeometry[]) => { const g = mergeGeometries(l.map((x) => x.index ? x : x.toNonIndexed()), false); g.scale(ECHELLE_PILIER * 1.12, ECHELLE_PILIER, ECHELLE_PILIER * 1.12); return g }
  return { metal: fusion(metal), bleu: fusion(bleu), lumiere: fusion(lumiere) }
}

export function materiauxPilier() {
  return {
    metal: new THREE.MeshStandardMaterial({ color: '#8d959f', emissive: '#0b2a38', emissiveIntensity: 1.0, metalness: 0.35, roughness: 0.5, flatShading: true }),
    bleu: new THREE.MeshStandardMaterial({ color: '#2c52c4', emissive: '#0b2060', emissiveIntensity: 1.4, metalness: 0.3, roughness: 0.45, flatShading: true }),
    lumiere: new THREE.MeshStandardMaterial({ color: '#0a3a46', emissive: '#10c8ff', emissiveIntensity: 1.9, roughness: 0.3 }),
  }
}

// Ruban vertical qui suit une ligne brisée : chaque point donne x, z, altitude du bas ; aU = distance parcourue (continue, sans couture), aV = hauteur au-dessus du bas.
export type PointMur = { x: number; z: number; y: number }
export function ruban(points: PointMur[], haut: number, bas: number | ((p: PointMur) => number) = 0, fermer = false) {
  const n = points.length, pos: number[] = [], u: number[] = [], v: number[] = [], b0: number[] = [], uv: number[] = [], idx: number[] = []
  let d = 0
  for (let i = 0; i < n; i++) {
    if (i) d += Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.z - points[i - 1]!.z)
    const p = points[i]!
    const b = typeof bas === 'function' ? bas(p) : bas // le bas peut varier par point (descend jusqu'au niveau de la mer)
    pos.push(p.x, p.y + b, p.z, p.x, p.y + haut, p.z)
    u.push(d, d); v.push(b, haut); b0.push(b, b); uv.push(d, 0, d, 1)
    if (i) { const a = (i - 1) * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) }
  }
  if (fermer) { const a = (n - 1) * 2; idx.push(a, a + 1, 0, a + 1, 1, 0) }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('aU', new THREE.Float32BufferAttribute(u, 1))
  g.setAttribute('aV', new THREE.Float32BufferAttribute(v, 1))
  g.setAttribute('aBas', new THREE.Float32BufferAttribute(b0, 1))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

const COMMUN = `
  float h21(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
`

// Panneau translucide (fond cyan turquoise saturé, mélange « prémultiplié » : l'éclat s'ajoute sans délaver le fond) :
// deux couches d'hexagones (la couche arrière bouge avec la parallaxe : effet de profondeur), voiles de lumière verticaux doux,
// impulsions d'énergie qui parcourent le mur, étincelles qui montent, filet lumineux à chaque pilier, bords haut et bas très lumineux.
export function materielPanneau(temps: { value: number }) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, premultipliedAlpha: true,
    uniforms: { uTime: temps, uEmis: emissif, uH: { value: HAUTEUR }, uSp: { value: ESPACEMENT }, uPas: { value: 1.2 } },
    vertexShader: `attribute float aU; attribute float aV; attribute float aBas; varying float vU; varying float vV; varying float vBas; varying vec3 vW; varying vec3 vN;
      void main(){ vU = aU; vV = aV; vBas = aBas; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal); gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: `uniform float uTime, uEmis, uH, uSp, uPas; varying float vU; varying float vV; varying float vBas; varying vec3 vW; varying vec3 vN;
      ${COMMUN}
      float hexBord(vec2 p, out vec2 id){
        vec2 r = vec2(1.0, 1.7320508), h = r * 0.5;
        vec2 a = mod(p, r) - h, b = mod(p - h, r) - h;
        vec2 gv = dot(a, a) < dot(b, b) ? a : b;
        id = p - gv; vec2 q = abs(gv);
        return 0.5 - max(dot(q, vec2(0.5, 0.8660254)), q.x);
      }
      void main(){
        vec3 N = normalize(vN), vue = normalize(cameraPosition - vW);
        float cv = abs(dot(N, vue));
        vec3 T = normalize(cross(vec3(0.0, 1.0, 0.0), N));
        vec2 par = vec2(vue.y, dot(vue, T)) / max(cv, 0.3); // décalage de parallaxe de la couche arrière (hauteur, longueur)
        float nuit = clamp((uEmis - 0.6) / 2.4, 0.0, 1.0);
        float vh = max(vV, 0.0);

        vec2 id1, id2;
        float e1 = hexBord(vec2(vV, vU) / uPas, id1);
        float l1 = 1.0 - smoothstep(0.011, 0.019 + fwidth(e1) * 1.2, e1);
        float g1 = exp(-max(e1, 0.0) * 22.0);
        float e2 = hexBord((vec2(vV, vU) + par * 0.9) / (uPas * 2.0) + vec2(0.37), id2);
        float l2 = 1.0 - smoothstep(0.008, 0.014 + fwidth(e2) * 1.2, e2);
        float r1 = h21(id1), r2 = h21(id2 + 3.1);
        float cel = step(0.86, r1) * (0.5 + 0.5 * sin(uTime * (0.7 + r1 * 1.2) + r1 * 40.0));
        float cel2 = step(0.9, r2) * (0.5 + 0.5 * sin(uTime * 0.5 + r2 * 30.0));

        // voiles verticaux : filaments fins déformés + nappes douces, plus calmes par endroits
        float w = vn(vec2(vU * 0.7, vV * 0.12 + uTime * 0.08));
        float cu = vU * 2.4 + 2.2 * w + 0.5 * sin(vV * 0.3 + uTime * 0.3);
        float f1 = pow(1.0 - abs(2.0 * vn(vec2(cu, vV * 0.05 - uTime * 0.16)) - 1.0), 5.0);
        float cu2 = vU * 5.3 + 3.0 * vn(vec2(vU * 1.3 + 5.0, vV * 0.2 - uTime * 0.12));
        float f2 = pow(1.0 - abs(2.0 * vn(vec2(cu2, vV * 0.09 - uTime * 0.3)) - 1.0), 10.0);
        float calme = 0.35 + 0.65 * vn(vec2(vU * 0.25, vV * 0.06 + uTime * 0.04));
        float voile = (f1 * 0.55 + f2 * 0.8) * calme;
        float doux = vn(vec2(vU * 0.8, vV * 0.18 - uTime * 0.1));

        // impulsion d'énergie qui parcourt le mur et étincelles qui montent
        float ph = fract(vU / 120.0 - uTime * 0.05);
        float pulse = smoothstep(0.0, 0.03, ph) * (1.0 - smoothstep(0.03, 0.16, ph));
        float col = floor(vU / 0.7), cr = h21(vec2(col, 7.7));
        float t = fract(vV / uH * 0.9 - uTime * (0.08 + 0.1 * cr) + cr * 5.0);
        float dash = smoothstep(0.0, 0.012, t) * (1.0 - smoothstep(0.012, 0.05, t));
        float spark = step(0.78, cr) * dash * (1.0 - smoothstep(0.02, 0.08, abs(fract(vU / 0.7) - 0.5))) * step(0.0, vV);

        // bords : filet à chaque pilier, haut et bas du panneau
        float m = mod(vU + uSp * 0.5, uSp) - uSp * 0.5;
        float desc = pow(clamp(1.0 - vh / uH, 0.0, 1.0), 1.4);
        float pilL = exp(-m * m / 0.012) * (0.45 + 0.55 * desc), pilG = exp(-m * m / 0.8) * desc;
        float hautLigne = 1.0 - smoothstep(0.0, 0.2, uH - vV), hautLueur = exp(-(uH - vV) / 1.4);
        float sous = step(vV, 0.0); // sous le sol (jusqu'au bas du panneau) : le mur continue, avec son propre bord lumineux tout en bas
        float basLigne = mix(1.0 - smoothstep(0.0, 0.16, vV), 1.0 - smoothstep(0.0, 0.16, vV - vBas), sous), basLueur = mix(exp(-vh / 1.8), exp(-(vV - vBas) / 1.8), sous);
        float fres = pow(1.0 - cv, 2.5);

        vec3 fond = mix(vec3(0.0, 0.6, 0.92), vec3(0.0, 0.42, 0.9), nuit);
        vec3 vif = mix(vec3(0.25, 0.95, 1.0), vec3(0.06, 0.78, 1.0), nuit);
        float ligne = l1 * (0.85 + 0.7 * pulse) + l2 * 0.24 + g1 * 0.05;
        float eclat = voile * 1.0 + doux * 0.2 + cel * 0.07 + cel2 * l2 * 0.4 + pilL * 1.6 + pilG * 0.3 + spark * 1.4 + pulse * 0.25 + (hautLigne + basLigne) * 3.4 + (hautLueur + basLueur) * 0.8;
        float aFond = clamp(mix(0.48, 0.40, nuit) + 0.1 * doux + 0.12 * voile + 0.25 * fres + 0.15 * (hautLueur + basLueur) + 0.2 * l1, 0.0, 0.93);
        vec3 glow = vif * (ligne * 0.9 * (1.0 + 0.3 * nuit) + eclat * (1.0 + 0.7 * nuit)) * (1.0 + 0.0 * nuit);
        gl_FragColor = vec4(fond * aFond + glow, aFond);
      }`,
  })
}

// Verre teinté : multiplie ce qu'on voit à travers le panneau par une teinte cyan (le ciel clair ne délave plus le panneau en plein jour).
export function materielVerre() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, blendEquation: THREE.AddEquation,
    uniforms: { uEmis: emissif },
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uEmis; void main(){ float nuit = clamp((uEmis - 0.6) / 2.4, 0.0, 1.0); gl_FragColor = vec4(mix(vec3(0.04, 0.22, 0.42), vec3(0.75, 0.93, 1.0), nuit), 1.0); }',
  })
}

// Halo de sol au pied de chaque pilier (un seul objet instancié pour tous) : la lumière du panneau déborde sur le sol ou sur l'eau.
export function materielHalo() {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uEmis: emissif },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; vec4 p = vec4(position, 1.0);
      #ifdef USE_INSTANCING
      p = instanceMatrix * p;
      #endif
      gl_Position = projectionMatrix * modelViewMatrix * p; }`,
    fragmentShader: `uniform float uEmis; varying vec2 vUv;
      void main(){ float r = length(vUv - 0.5) * 2.0; float nuit = clamp((uEmis - 0.6) / 2.4, 0.0, 1.0);
        float k = pow(max(1.0 - r, 0.0), 2.4) * (0.45 + 0.55 * nuit); gl_FragColor = vec4(vec3(0.05, 0.75, 1.0) * k, 1.0); }`,
  })
}

// Lueur additive : dégradé de la ligne de base vers l'extérieur (sol) ou vers le haut (bord supérieur du panneau).
export function materielLueur(force: number) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uF: { value: force } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uF; varying vec2 vUv; void main(){ float k = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 3.2); gl_FragColor = vec4(vec3(0.1, 0.8, 1.0) * k * uF, 1.0); }',
  })
}

// Faisceau fusiforme à chaque pilier (deux plans croisés) : cœur blanc très fin, volutes, particules.
export function materielFaisceau(temps: { value: number }) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: temps },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; vec4 p = vec4(position, 1.0);\n#ifdef USE_INSTANCING\n p = instanceMatrix * p;\n#endif\n gl_Position = projectionMatrix * modelViewMatrix * p; }',
    fragmentShader: `uniform float uTime; varying vec2 vUv; ${COMMUN}
      void main(){
        float y = vUv.y, x = (vUv.x - 0.5) * 2.0;
        float lentille = sqrt(max(0.0, 1.0 - (2.0 * y - 1.0) * (2.0 * y - 1.0)));
        float large = max(lentille, 0.001);
        float travers = abs(x) / large;
        float corps = (1.0 - smoothstep(0.0, 1.0, travers)) * 0.22 * lentille;
        float coeur = exp(-(x * 22.0) * (x * 22.0)) * (0.35 + 0.65 * lentille);
        float volute = exp(-((x - sin(y * 22.0 - uTime * 2.0) * 0.28 * lentille) * 16.0) * ((x - sin(y * 22.0 - uTime * 2.0) * 0.28 * lentille) * 16.0)) * 0.25 * lentille;
        vec2 g = vec2(x * 7.0, y * 40.0 - uTime * 3.0);
        vec2 cg = fract(g) - 0.5; float grain = step(0.985, h21(floor(g))) * smoothstep(0.35, 0.0, length(cg)) * (1.0 - smoothstep(0.0, 1.0, travers)) * lentille * 0.8;
        vec3 c = vec3(0.12, 0.8, 1.0) * corps + vec3(0.75, 1.0, 1.0) * (coeur + volute + grain);
        gl_FragColor = vec4(c, 1.0);
      }`,
  })
}

// Un tronçon de mur complet entre deux piliers (prototype) : renvoie le groupe et la fonction de mise à jour de l'animation.
// Prépare le modèle GLB du pylône : pied à y = 0, centré, mis à la hauteur voulue ; la lueur cyan est tirée de la couleur de la texture (pas de texture d'émission dans le fichier).
export const emissif = { value: 1 }
export const clarte = { value: 0 } // clarté propre à la texture (la nuit, le métal reste lisible)
export function preparerPilier(scene: THREE.Object3D, hauteur: number) {
  const box = new THREE.Box3().setFromObject(scene), taille = box.getSize(new THREE.Vector3()), centre = box.getCenter(new THREE.Vector3())
  const s = hauteur / taille.y
  const cadre = new THREE.Group()
  scene.position.set(-centre.x, -box.min.y, -centre.z)
  const echelle = new THREE.Group(); echelle.add(scene); echelle.scale.setScalar(s); cadre.add(echelle)
  scene.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
    if (!m || !m.isMeshStandardMaterial) return
    o.castShadow = o.receiveShadow = true
    m.metalness = Math.min(m.metalness, 0.4) // le fichier est 100 % métal : sans reflets du décor il paraît noir le jour
    m.roughness = Math.min(m.roughness, 0.8)
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uEmis = emissif; sh.uniforms.uClarte = clarte
      sh.fragmentShader = 'uniform float uEmis; uniform float uClarte;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        float cy = diffuseColor.g + diffuseColor.b - 2.0 * diffuseColor.r;
        totalEmissiveRadiance += diffuseColor.rgb * smoothstep(0.55, 0.95, cy) * uEmis + diffuseColor.rgb * uClarte;`)
    }
    m.needsUpdate = true
  })
  return cadre
}

export function creerTroncon(points: PointMur[], temps: { value: number }, modele?: THREE.Object3D, rotation = 0) {
  const racine = new THREE.Group()
  const mats = materiauxPilier()
  const geo = geometriesPilier()
  const verre = new THREE.Mesh(ruban(points, HAUTEUR), materielVerre()); verre.renderOrder = 4; racine.add(verre)
  const panneau = new THREE.Mesh(ruban(points, HAUTEUR), materielPanneau(temps)); panneau.renderOrder = 5
  racine.add(panneau)
  const lueurHaut = new THREE.Mesh(ruban(points, 2.2, HAUTEUR), materielLueur(0.9)); lueurHaut.renderOrder = 6
  racine.add(lueurHaut)
  // lueur au sol des deux côtés : deux rubans horizontaux décalés de ±3 m (construits à la main à partir de la ligne)
  const sol = (cote: number) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = []
    points.forEach((p, i) => {
      const a = points[Math.max(0, i - 1)]!, b = points[Math.min(points.length - 1, i + 1)]!
      const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l
      pos.push(p.x, p.y + 0.06, p.z, p.x + nx * cote * 3.2, p.y + 0.06, p.z + nz * cote * 3.2)
      uv.push(0, 0, 0, 1)
      if (i) { const k = (i - 1) * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
    })
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx)
    const m = new THREE.Mesh(g, materielLueur(0.22)); m.renderOrder = 4
    return m
  }
  racine.add(sol(1), sol(-1))
  // piliers : un tous les 16 m le long de la ligne (ici aux extrémités)
  const faisceau = materielFaisceau(temps)
  const plan = new THREE.PlaneGeometry(1.7, HAUTEUR - 5, 1, 1).translate(0, (HAUTEUR - 5) / 2 + 5.3, 0)
  for (let i = 0; i < points.length; i++) {
    const p = points[i]!, q = points[Math.min(points.length - 1, i + 1)]!, o = points[Math.max(0, i - 1)]!
    const cap = Math.atan2(q.x - o.x, q.z - o.z) // le mur est dans le plan local x ; z local = normale
    const g = new THREE.Group(); g.position.set(p.x, p.y, p.z); g.rotation.y = cap - Math.PI / 2
    if (modele) { const c = modele.clone(true); c.rotation.y = rotation; g.add(c) } else {
      const ms = [new THREE.Mesh(geo.metal, mats.metal), new THREE.Mesh(geo.bleu, mats.bleu), new THREE.Mesh(geo.lumiere, mats.lumiere)]
      for (const m of ms) { m.castShadow = true; m.receiveShadow = true; g.add(m) }
    }
    const f1 = new THREE.Mesh(plan, faisceau), f2 = new THREE.Mesh(plan, faisceau); f2.rotation.y = Math.PI / 2
    f1.renderOrder = f2.renderOrder = 7
    g.add(f1, f2)
    racine.add(g)
  }
  racine.userData.mats = mats
  return racine
}
