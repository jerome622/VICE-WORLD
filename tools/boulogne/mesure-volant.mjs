// Cherche les pièces du modèle du bus autour du volant (matières, tailles)
import { openBrowser } from './navigateur.mjs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 800, 600)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&q=bas')
  const r = await b.run(`(async()=>{
    const T = await import('/node_modules/three/build/three.module.js')
    const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
    const gltf = await new GLTFLoader().loadAsync('/models/cars/bus-carrosserie.glb'); gltf.scene.updateMatrixWorld(true); const out = []
    gltf.scene.traverse(o => { if (!o.isMesh) return
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld), p = g.attributes.position, ix = g.index, par = Array.from({length: p.count}, (_, i) => i)
      const f = a => { while (par[a] !== a) { par[a] = par[par[a]]; a = par[a] } return a }
      for (let t = 0; t < ix.count; t += 3) { const r = f(ix.getX(t)); par[f(ix.getX(t+1))] = r; par[f(ix.getX(t+2))] = r }
      const bx = new Map(), cnt = new Map()
      for (let t = 0; t < ix.count; t++) { const k = ix.getX(t), r = f(k); let b = bx.get(r); if (!b) bx.set(r, b = new T.Box3()); b.expandByPoint(new T.Vector3().fromBufferAttribute(p, k)); cnt.set(r, (cnt.get(r)||0) + 1/3) }
      const zone = new T.Box3(new T.Vector3(-1.1, 1.1, -5.6), new T.Vector3(-0.4, 1.9, -4.9))
      for (const [r, b] of bx) { const s = b.getSize(new T.Vector3()); if (zone.intersectsBox(b) && s.x < 1.2 && Math.max(s.x, s.y) > 0.2) out.push(o.material.name + ' ' + Math.round(cnt.get(r)) + ' tri ' + b.min.toArray().map(v => +v.toFixed(3)) + ' -> ' + b.max.toArray().map(v => +v.toFixed(3))) } })
    return out.join('\\n') })()`)
  console.log(r); console.log(b.errors.slice(0,3))
} finally { b.close() }
