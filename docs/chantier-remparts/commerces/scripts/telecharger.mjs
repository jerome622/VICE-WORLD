import fs from 'node:fs'
const pages = Object.values(JSON.parse(fs.readFileSync(new URL('../donnees/commons.json', import.meta.url))))
const want = [/restaurant "La Place"/, /caf. "de la Mairie"/, /pub "La Table/, /13 Place Godefroy/, /Place de la R.sistance\.JPG/, /Place Godefroy de Bouillon - View/, /Place de la R.sistance - View/, /Puits d'Amour/, /Old Town - panoramio/, /Ville Fortifi.e.*panoramio/, /Vieux centre de Boulogne - panoramio/, /the Rue d'Aumont/, /the Rue Saint-Jean/, /Grande Rue\.JPG/, /town hall and belfry/]
const rows = []
for (const p of pages) if (want.some((w) => w.test(p.title))) {
  if (!p.imageinfo) { const j = await (await fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=1280&titles=' + encodeURIComponent(p.title), { headers: { 'User-Agent': 'client-reperage/1.0' } })).json(); p.imageinfo = Object.values(j.query.pages)[0].imageinfo }
  const i = p.imageinfo[0], m = i.extmetadata, g = (k) => (m[k]?.value || '').replace(/<[^>]+>/g, '').trim().replace(/\s+/g, ' ')
  const url = i.thumburl.replace(/\/1280px-/, '/1920px-')
  const name = p.title.slice(5).replace(/\.(jpe?g)$/i, '').replace(/[^A-Za-z0-9]+/g, '-').slice(-60) + '.jpg'
  const f = new URL('../photos/' + name, import.meta.url)
  if (!fs.existsSync(f)) {
    let r = await fetch(url, { headers: { 'User-Agent': 'client-reperage/1.0' } })
    if (!r.ok) r = await fetch(i.thumburl, { headers: { 'User-Agent': 'client-reperage/1.0' } })
    if (r.ok) fs.writeFileSync(f, Buffer.from(await r.arrayBuffer())); else console.log('echec', r.status, name)
    await new Promise((s) => setTimeout(s, 1500))
  }
  rows.push(`| ${name} | [page](${i.descriptionurl}) | ${g('Artist').slice(0, 40)} | ${g('LicenseShortName')} | ${g('DateTimeOriginal').slice(0, 19)} |`)
}
for (const p of JSON.parse(fs.readFileSync(new URL('../donnees/panoramax-remparts.json', import.meta.url)))) {
  const name = 'pano-' + p.id.slice(0, 8) + '.jpg'
  const r = await fetch(p.sd, { headers: { 'User-Agent': 'client-reperage/1.0' } })
  if (r.ok) fs.writeFileSync(new URL('../photos/' + name, import.meta.url), Buffer.from(await r.arrayBuffer()))
  rows.push(`| ${name} | https://api.panoramax.xyz/?pic=${p.id} | ${p.who} | ${p.lic} | ${p.date} (x ${p.x}, z ${p.z}, cap ${p.az}) |`)
}
fs.writeFileSync(new URL('../SOURCES.md', import.meta.url), '# Photos utilisées par l\'agent commerces (consultées le 09/12/2026)\n\n| Fichier | Page | Auteur | Licence | Date |\n|---|---|---|---|---|\n' + rows.join('\n') + '\n')
console.log(rows.length)
