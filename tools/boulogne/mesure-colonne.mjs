// Cherche, par triangle, les pièces du modèle du bus dans une zone (arguments : xmin ymin zmin xmax ymax zmax) : matière, nombre, boîte
import { openBrowser } from './navigateur.mjs'
const z = process.argv.slice(2).map(Number)
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 800, 600)
try {
  await b.open('http://localhost:5173/boulogne.html?boulogne=1&q=bas')
  const r = await b.run(`(async()=>{
    const T = await import('/node_modules/three/build/three.module.js')
    const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
    const gltf = await new GLTFLoader().loadAsync('/models/cars/bus-carrosserie.glb'); gltf.scene.updateMatrixWorld(true)
    const zone = new T.Box3(new T.Vector3(${z[0]}, ${z[1]}, ${z[2]}), new T.Vector3(${z[3]}, ${z[4]}, ${z[5]})), res = new Map()
    gltf.scene.traverse(o => { if (!o.isMesh) return
      const g = o.geometry.clone().applyMatrix4(o.matrixWorld), p = g.attributes.position, ix = g.index, c = new T.Vector3(), v = new T.Vector3()
      for (let t = 0; t < ix.count; t += 3) { c.set(0,0,0); for (let k = 0; k < 3; k++) c.add(v.fromBufferAttribute(p, ix.getX(t+k))); c.multiplyScalar(1/3)
        if (!zone.containsPoint(c)) continue
        let e = res.get(o.material.name); if (!e) res.set(o.material.name, e = { n: 0, box: new T.Box3() }); e.n++; e.box.expandByPoint(c) } })
    return [...res].map(([m, e]) => m + ' ' + e.n + ' tri ' + e.box.min.toArray().map(v => +v.toFixed(2)) + ' -> ' + e.box.max.toArray().map(v => +v.toFixed(2))).join('\\n') })()`)
  console.log(r); console.log(b.errors.slice(0,3))
} finally { b.close() }
