// génère vues-rues.json : un point de vue au milieu de chaque rue (le plus long segment OSM dans les remparts), regard le long de la rue
import { readFileSync, writeFileSync } from 'node:fs'
import { inRemparts, REMPARTS_SECTORS as IDS } from '../../../../src/boulogne/remparts.ts'
const D = 'F:/VICE-WORLD/public/data/boulogne/'
const want = ['Rue de Lille','Rue Saint-Jean',"Rue d'Aumont","Rue du Puits d'Amour",'Rue de la Balance','Rue de Bernet','Rue du Château',"Rue de l'Oratoire",'Rue Henry','Parvis Notre-Dame','Place Godefroy de Bouillon','Place de la Résistance','Rue Saint-Martin','Rue de la Providence','Rue du Cloître','Rue Guyale','Rue de Campaigno','Rue des Ursulines',"Rue Auguste d'Hautefeuille",'Rue des Echevins','Rue de Pressy','Enclos Évéché','Promenade des Remparts','Promenade des Douves','Porte Neuve','Porte des Dunes','Rue des Pipots']
const by = {}
for (const id of IDS) for (const l of JSON.parse(readFileSync(`${D}${id}.osm.json`, 'utf8')).lines) if (l.highway && l.name) for (const [ax, az, bx, bz] of l.segments) {
  const mx = (ax + bx) / 2, mz = (az + bz) / 2
  if (!inRemparts(mx, mz)) continue
  ;(by[l.name] ??= []).push({ x: mx, z: mz, len: Math.hypot(bx - ax, bz - az), cap: Math.atan2(-(bx - ax), -(bz - az)) })
}
const out = []
for (const n of Object.keys(by)) { const s = by[n].sort((a, b) => b.len - a.len); const tot = by[n].reduce((t, v) => t + v.len, 0); out.push({ nom: n, n: by[n].length, tot: +tot.toFixed(0), ...s[0] }) }
console.log(out.map((o) => `${o.nom} ${o.tot}m ${o.n}seg`).join('\n'))
writeFileSync('vues-rues.json', JSON.stringify(out, null, 1))
