// Mesure des fichiers .glb (taille réelle avec les transformations des nœuds). node mesure-glb.mjs fichier1 fichier2 ...
import { openBrowser, sleep } from './navigateur.mjs'
import { readFileSync } from 'node:fs'
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 800, 600)
try {
  await b.open('http://localhost:5173/boulogne.html?q=bas'); await sleep(1500)
  for (const f of process.argv.slice(2)) {
    const data = readFileSync(f).toString('base64')
    console.log(f.split('/').pop(), await b.run(`(async()=>{
      const T = await import('/node_modules/three/build/three.module.js')
      const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
      const gltf = await new GLTFLoader().parseAsync(Uint8Array.from(atob('${data}'), (x) => x.charCodeAt(0)).buffer, '')
      gltf.scene.updateMatrixWorld(true); const out = []
      gltf.scene.traverse((o) => { if (!o.isMesh) return; const bx = new T.Box3().setFromObject(o), s = bx.getSize(new T.Vector3()), c = bx.getCenter(new T.Vector3())
        out.push(o.name + ' tri=' + (o.geometry.index ? o.geometry.index.count / 3 : '?') + ' mat=' + o.material.name + ' size=' + s.toArray().map((v) => +v.toFixed(3)) + ' ctr=' + c.toArray().map((v) => +v.toFixed(3))) })
      const all = new T.Box3().setFromObject(gltf.scene); return 'TOTAL ' + all.getSize(new T.Vector3()).toArray().map((v) => +v.toFixed(3)) + '\\n  ' + out.join('\\n  ') })()`))
  }
} finally { b.close() }
