// Affiche un modèle .glb sous plusieurs angles dans le navigateur invisible. node voir-modele.mjs fichier.glb préfixe [couleurs]
// couleurs = chaque matière d'une couleur différente (pour repérer les pièces)
import { openBrowser, sleep } from './navigateur.mjs'
import { writeFileSync, readFileSync } from 'node:fs'
const [file, prefix, mode] = process.argv.slice(2)
const b = await openBrowser('F:/VICE-WORLD-tests/profil-controle', 1100, 700)
try {
  await b.open('http://localhost:5173/boulogne.html?q=bas')
  await sleep(1500)
  const data = readFileSync(file).toString('base64')
  const vues = [['3q-av', -1, 1.1, -1], ['3q-ar', 1, 1.1, 1], ['cote', 1, 0.2, 0], ['dessus', 0.001, 1, 0.001]]
  for (const [nom, dx, dy, dz] of vues) {
    await b.run(`(async()=>{
      const T = await import('/node_modules/three/build/three.module.js')
      const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
      document.getElementById('__v')?.remove()
      const c = document.createElement('canvas'); c.id = '__v'; c.width = 1100; c.height = 700; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99999'; document.body.append(c)
      const r = new T.WebGLRenderer({ canvas: c, antialias: true }); r.setSize(1100, 700, false); r.setClearColor(0x8899aa)
      const bin = Uint8Array.from(atob('${data}'), (x) => x.charCodeAt(0)).buffer
      const gltf = await new GLTFLoader().parseAsync(bin, '')
      const s = new T.Scene(); s.add(gltf.scene); s.add(new T.HemisphereLight(0xffffff, 0x445566, 2.2)); const d = new T.DirectionalLight(0xffffff, 2); d.position.set(3, 5, 2); s.add(d)
      const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff, 0xff8800, 0x8800ff, 0x88ff00, 0x0088ff, 0xffffff, 0x444444]
      if ('${mode ?? ''}' === 'couleurs') { const seen = new Map(); gltf.scene.traverse((o) => { if (o.isMesh) { const ms = Array.isArray(o.material) ? o.material : [o.material]; o.material = ms.map((m) => { if (!seen.has(m)) seen.set(m, new T.MeshStandardMaterial({ color: colors[seen.size % colors.length] })); return seen.get(m) })[0] } }) }
      const box = new T.Box3().setFromObject(gltf.scene), ctr = box.getCenter(new T.Vector3()), size = box.getSize(new T.Vector3()), big = Math.max(size.x, size.y, size.z)
      const cam = new T.PerspectiveCamera(35, 1100 / 700, 0.1, 100)
      cam.position.copy(ctr).add(new T.Vector3(${dx}, ${dy}, ${dz}).normalize().multiplyScalar(big * 1.1)); cam.lookAt(ctr)
      r.render(s, cam); window.__info = JSON.stringify({ size: size.toArray(), min: box.min.toArray(), max: box.max.toArray() })
    })()`)
    await sleep(2500)
    writeFileSync(`${prefix}-${nom}.png`, await b.shot())
  }
  console.log(await b.run('window.__info'), b.errors.slice(0, 3))
} finally { b.close() }
