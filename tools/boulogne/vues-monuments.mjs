// node tools/boulogne/vues-monuments.mjs <dossier> [noms…] — captures des monuments et du port, toujours aux mêmes points.
import { mkdirSync, writeFileSync } from 'node:fs'
import { openBrowser, sleep } from './navigateur.mjs'

// nom : [caméra x, y, z], [cible x, y, z]
export const VIEWS = {
  beffroi: [[600, 66, 118], [652, 76, 71]],
  hotel: [[598, 62, 70], [660, 62, 62]],
  basilique: [[655, 105, 45], [790, 100, -60]],
  facade: [[690, 68, 18], [760, 80, -36]],
  rempartsAir: [[300, 330, 360], [720, 40, 40]],
  porteDunes: [[515, 52, 28], [549, 52, 35]],
  porteNeuve: [[912, 66, -125], [873, 62, -93]],
  chateau: [[1040, 90, -70], [950, 66, 10]],
  palais: [[545, 66, 55], [582, 62, 30]],
  colonne: [[900, 120, -1640], [985, 115, -1729]],
  nausicaa: [[-860, 80, -380], [-660, 12, -540]],
  marina: [[-300, 45, 330], [-420, 0, 180]],
  bassin: [[-420, 40, -60], [-560, 4, -180]],
  portAir: [[-250, 330, 500], [-750, 0, -100]],
  digue: [[-2300, 110, -700], [-2650, 5, -1100]],
  alprech: [[-2935, 68, 3012], [-2979, 60, 2973]],
  nuit: [[560, 110, 190], [740, 80, -20]],
  bordEst: [[5700, 320, -500], [7200, 40, -500]],
  haie: [[955, 125, -1690], [915, 100, -1650]],
}
if (process.argv[1]?.endsWith('vues-monuments.mjs')) {
  const out = process.argv[2] ?? 'F:/VICE-WORLD-tests/p8/vues'
  const names = process.argv.length > 3 ? process.argv.slice(3) : Object.keys(VIEWS)
  mkdirSync(out, { recursive: true })
  const b = await openBrowser()
  try {
    const url = ([c, t], night) => `http://localhost:5173/boulogne.html?boulogne=1&q=eleve${process.env.AVANT ? '&monuments=0' : ''}&heure=${night ? 22 : 11}&x=${c[0]}&y=${c[1]}&z=${c[2]}&cap=${Math.atan2(c[0] - t[0], c[2] - t[2])}&pente=${Math.atan2(t[1] - c[1], Math.hypot(t[0] - c[0], t[2] - c[2]))}`
    for (const name of names) {
      await b.open(url(VIEWS[name], name === 'nuit'))
      await sleep(1500)
      const missing = await b.settle(45000)
      await sleep(1500)
      writeFileSync(`${out}/${name}.png`, await b.shot())
      console.log(name, missing.length ? `non prêts : ${missing}` : 'ok', JSON.stringify(await b.run('window.__boulogne().info')))
    }
    console.log('ERREURS :', b.errors.length ? b.errors.slice(0, 5) : 'aucune')
  } finally { b.close() }
}
