// node arbres.mjs — les arbres des remparts ne sont ni sur une chaussée (tous secteurs) ni dans un bâtiment ; &remparts=non inchangé
import { readFile } from 'node:fs/promises'
import { footprint, occupancy } from '../../../src/boulogne/batiments.ts'
import { streetNetwork } from '../../../src/boulogne/rues.ts'
import { furnish } from '../../../src/boulogne/amenagements.ts'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../src/boulogne/remparts.ts'
const D = new URL('../../../public/data/boulogne/', import.meta.url)
const read = async (n) => JSON.parse(await readFile(new URL(n, D), 'utf8'))
for (const q of ['?remparts=non', '']) {
  globalThis.location = { search: q }
  const all = []
  for (const id of IDS) {
    const sector = await read(`${id}.json`), prints = sector.buildings.map((b) => footprint(b.ring))
    const net = streetNetwork(sector, { sector, prints, neighbours: occupancy(prints), attributes: [], streets: [], nearWater: () => false })
    all.push({ net, items: furnish(sector, net, await read(`${id}.decor.json`).catch(() => ({ vegetation: [], parkings: [] }))) })
  }
  const trees = all.flatMap((a) => a.items.trees), inside = trees.filter((t) => inRemparts(t.x, t.z))
  console.log(q || 'avec le chantier', 'arbres', trees.length, 'dans les remparts', inside.length,
    'sur chaussée', inside.filter((t) => all.some((a) => a.net.onRoad(t.x, t.z, -1, 0.3))).length,
    'dans un bâtiment', inside.filter((t) => all.some((a) => a.net.inBuilding(t.x, t.z))).length)
}
