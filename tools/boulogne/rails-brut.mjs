// node tools/boulogne/rails-brut.mjs — télécharge les voies ferrées et gares de la zone du jeu (IGN BD TOPO, Licence Ouverte 2.0) vers tools/boulogne/rails-brut.json
import { writeFile } from 'node:fs/promises'
import { createClient } from './telechargement.mjs'
const client = createClient({ perSecond: 1 })
const O = { e: 601250, n: 7070750 } // origine du jeu (manifest.json)
const BBOX = `${O.e - 3300},${O.n - 5300},${O.e + 6300},${O.n + 9300},urn:ogc:def:crs:EPSG::2154` // jeu : x -3250..6250, z -9250..5250 (z = n d'origine − n) → n de O.n−5250 à O.n+9250
async function couche(layer) {
  const out = []
  for (let start = 0; ; start += 5000) {
    const url = `https://data.geopf.fr/wfs/ows?SERVICE=WFS&VERSION=2.0.0&REQUEST=GetFeature&TYPENAMES=${layer}&OUTPUTFORMAT=application/json&SRSNAME=urn:ogc:def:crs:EPSG::2154&BBOX=${BBOX}&COUNT=5000&STARTINDEX=${start}`
    const page = JSON.parse((await client.get(url)).toString('utf8'))
    out.push(...page.features)
    if (page.features.length < 5000) return out
  }
}
const resultat = {}
for (const layer of ['BDTOPO_V3:troncon_de_voie_ferree', 'BDTOPO_V3:equipement_de_transport']) {
  resultat[layer] = await couche(layer)
  console.log(layer, resultat[layer].length)
}
await writeFile(new URL('./rails-brut.json', import.meta.url), JSON.stringify(resultat))
