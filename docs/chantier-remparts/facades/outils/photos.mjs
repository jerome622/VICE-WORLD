// Liste les photos libres autour de la Haute-Ville (Commons : recherche par nom de rue ; Panoramax : emprise). Aucune donnée personnelle envoyée.
import { writeFileSync } from 'node:fs'
const UA = { 'User-Agent': 'inventaire-photos/1.0' }
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const api = async (p) => { for (let k = 0; ; k++) { await wait(2000 + k * 8000); try { return await (await fetch('https://commons.wikimedia.org/w/api.php?format=json&' + new URLSearchParams(p), { headers: UA })).json() } catch (e) { if (k > 3) throw e } } }
const out = {}
const terms = ['Parvis Notre-Dame', 'Place Godefroy de Bouillon', 'Place de la Résistance', 'Rue Guyale', 'Porte Gayole', "Rue d'Aumont", 'Rue Saint-Martin', 'Rue Saint-Jean', "Rue de l'Oratoire", 'Rue du Château', "Enclos de l'Évêché", 'Rue de la Providence', 'Rue du Puits d\'Amour', 'Rue de la Balance', 'Rue de Campaigno', 'Rue du Cloître', 'Rue de Bernet', 'Rue de Pressy', 'Rue Henry', 'Rue des Échevins', 'Rue des Ursulines', 'Rue Auguste d\'Hautefeuille', 'Les Annonciades', 'Ville Haute', 'Hôtel Desandrouins', 'Palais impérial', 'bibliothèque Annonciades', 'Rue de Lille hôtel']
for (const t of terms) {
  const r = await api({ action: 'query', generator: 'search', gsrnamespace: '6', gsrlimit: '50', gsrsearch: `"${t}" Boulogne`, prop: 'imageinfo|coordinates', iiprop: 'url|extmetadata', iiurlwidth: '1000' })
  out[t] = Object.values(r.query?.pages ?? {}).map((p) => { const i = p.imageinfo?.[0], m = i?.extmetadata ?? {}; return { titre: p.title, mini: i?.thumburl, page: i?.descriptionurl, auteur: (m.Artist?.value ?? '').replace(/<[^>]+>/g, '').trim().slice(0, 60), licence: m.LicenseShortName?.value, date: m.DateTimeOriginal?.value?.replace(/<[^>]+>/g, '').slice(0, 20), co: p.coordinates?.[0] && [p.coordinates[0].lat, p.coordinates[0].lon] } })
  console.log(t, out[t].length)
}
writeFileSync(new URL('../commons.json', import.meta.url), JSON.stringify(out, null, 1))
const pano = await (await fetch('https://api.panoramax.xyz/api/search?bbox=1.6102,50.7238,1.6175,50.7290&limit=1000', { headers: UA })).json()
writeFileSync(new URL('../panoramax.json', import.meta.url), JSON.stringify(pano))
console.log('panoramax', pano.features?.length, [...new Set(pano.features?.map((f) => (f.properties.datetime ?? '').slice(0, 10) + ' ' + f.properties.license + ' ' + (f.properties['pers:interior_orientation']?.field_of_view ?? '')))])
const all = new Map(); for (const [t, l] of Object.entries(out)) for (const p of l) if (!all.has(p.titre) && !/\.(pdf|djvu|svg|ogg|webm)$/i.test(p.titre)) all.set(p.titre, { ...p, t })
console.log(all.size); for (const p of all.values()) console.log(p.t.slice(0, 12), '|', p.titre.slice(5, 120), '|', p.licence, p.date?.slice(0, 4))
