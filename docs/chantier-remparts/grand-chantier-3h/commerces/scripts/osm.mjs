import { toGeo, toGame } from '../../../commerces/scripts/l93.mjs'
import { writeFileSync } from 'node:fs'
const RING=[[469.9,93.3],[471.3,90.8],[497.2,57.5],[529.7,16.3],[693.9,-159.6],[742.0,-206.5],[757.3,-209.8],[760.0,-208.8],[878.5,-107.0],[945.0,-40.5],[952.9,60.0],[898.1,132.5],[790.0,260.4],[712.2,336.3],[709.9,337.7],[707.2,336.9],[577.3,234.9],[501.8,156.1],[486.1,136.2],[480.7,126.5],[470.1,95.9]]
const inR=(x,z)=>RING.reduce((c,a,i)=>{const b=RING[(i+1)%RING.length];return (a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1])?!c:c},false)
const g=RING.map(([x,z])=>toGeo(x,z)),lons=g.map(a=>a[0]),lats=g.map(a=>a[1])
const bb=[Math.min(...lats),Math.min(...lons),Math.max(...lats),Math.max(...lons)].join(',')
console.log(bb)
const q=`[out:json][timeout:60];(nwr["shop"](${bb});nwr["amenity"~"restaurant|cafe|bar|pub|fast_food|pharmacy|bank|ice_cream|bureau_de_change|post_office"](${bb});nwr["craft"](${bb});nwr["tourism"~"hotel|guest_house|museum|gallery|information"](${bb}););out center tags;`
const r=await fetch('https://overpass-api.de/api/interpreter',{method:'POST',body:'data='+encodeURIComponent(q),headers:{'content-type':'application/x-www-form-urlencoded','user-agent':'vice-world-inventaire'}})
const j=await r.json()
const out=j.elements.map(e=>{const lat=e.lat??e.center?.lat,lon=e.lon??e.center?.lon;const [x,z]=toGame(lon,lat);return {id:e.type[0]+e.id,x:+x.toFixed(1),z:+z.toFixed(1),in:inR(x,z),t:e.tags}}).filter(e=>e.in)
writeFileSync('F:/VICE-WORLD/docs/chantier-remparts/grand-chantier-3h/commerces/osm.json',JSON.stringify(out,null,1))
console.log(j.elements.length,out.length)
