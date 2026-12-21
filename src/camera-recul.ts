import * as THREE from 'three'
import { busDashScreen } from './car-model'

// Caméra de recul du bus : une caméra au-dessus de la lunette arrière, dont l'image s'affiche sur l'écran du tableau de bord.
// Elle ne dessine le décor que pendant la marche arrière, dans la vue conducteur (sinon l'écran d'origine, éteint, reste visible).
const ecrans: THREE.Object3D[] = []
let actif = false
let dernier: THREE.Object3D | null = null
export const recul = {
  regler(bus: THREE.Object3D | null) {
    if (bus === dernier) return
    dernier = bus; actif = !!bus
    for (const e of ecrans) e.visible = false
    bus?.traverse((o) => { if (ecrans.includes(o)) o.visible = true })
  },
}
export function creerCameraRecul(): THREE.Object3D[] {
  return busDashScreen.map((face) => {
    face.geometry.computeBoundingBox()
    const size = face.geometry.boundingBox!.getSize(new THREE.Vector3()), largeur = 512, hauteur = Math.max(64, Math.round(largeur * size.y / size.x))
    const cible = new THREE.WebGLRenderTarget(largeur, hauteur, { samples: 2 })
    const camera = new THREE.PerspectiveCamera(75, size.x / size.y, 0.2, 120)
    camera.position.set(0.04, 2.5, 6.52) // repère du bus : avant = -z, donc la caméra regarde vers +z
    camera.rotation.set(-0.3, 0, 0)
    const pivot = new THREE.Group(); pivot.rotation.y = Math.PI; pivot.position.copy(camera.position); camera.position.set(0, 0, 0); pivot.add(camera)
    const ecran = new THREE.Mesh(face.geometry, new THREE.MeshBasicMaterial({ map: cible.texture, toneMapped: false }))
    ecran.position.copy(face.position); ecran.quaternion.copy(face.quaternion)
    ecran.visible = false
    ecran.onBeforeRender = (renderer, scene) => {
      if (!actif) return
      const courant = renderer.getRenderTarget(), xr = renderer.xr.enabled, ombres = renderer.shadowMap.autoUpdate
      renderer.xr.enabled = false; renderer.shadowMap.autoUpdate = false; ecran.visible = false
      renderer.setRenderTarget(cible); renderer.clear(); renderer.render(scene, camera)
      renderer.xr.enabled = xr; renderer.shadowMap.autoUpdate = ombres; renderer.setRenderTarget(courant); ecran.visible = true
    }
    ecrans.push(ecran)
    return [ecran, pivot]
  }).flat()
}
