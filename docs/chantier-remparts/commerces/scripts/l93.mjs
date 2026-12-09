// Lambert 93 <-> WGS84 (projection conique conforme, GRS80) ; x = E - 601250, z = 7070750 - N
const a = 6378137, e = 0.0818191910428, R = Math.PI / 180
const m = (p) => Math.cos(p) / Math.sqrt(1 - (e * Math.sin(p)) ** 2)
const t = (p) => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2)
const p1 = 49 * R, p2 = 44 * R, p0 = 46.5 * R, l0 = 3 * R
const n = Math.log(m(p1) / m(p2)) / Math.log(t(p1) / t(p2)), F = m(p1) / (n * t(p1) ** n), r0 = a * F * t(p0) ** n
export function toGame(lon, lat) { const r = a * F * t(lat * R) ** n, g = n * (lon * R - l0); return [700000 + r * Math.sin(g) - 601250, 7070750 - (6600000 + r0 - r * Math.cos(g))] }
export function toGeo(x, z) {
  const E = x + 601250, N = 7070750 - z, dx = E - 700000, dy = r0 - (N - 6600000), r = Math.hypot(dx, dy), tt = (r / (a * F)) ** (1 / n)
  let p = Math.PI / 2 - 2 * Math.atan(tt)
  for (let i = 0; i < 6; i++) p = Math.PI / 2 - 2 * Math.atan(tt * ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2))
  return [(Math.atan2(dx, dy) / n + l0) / R, p / R]
}
