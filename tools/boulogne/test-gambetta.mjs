import assert from 'node:assert/strict'
import { ASPHALT, CENTRE, RAISED, inRing, raisedAt, triangles } from '../../src/boulogne/gambetta.ts'
const area = (r) => Math.abs(r.reduce((s, a, i) => { const b = r[(i + 1) % r.length]; return s + a[0] * b[1] - b[0] * a[1] }, 0)) / 2
// un contour qui se recoupe donne des triangles dont la somme ne vaut pas sa surface
for (const [name, ring] of [['chaussée', ASPHALT], ...RAISED.map((r) => [r.name, r.ring])]) {
  const sum = triangles(ring).reduce((s, t) => s + area(t), 0)
  assert.ok(Math.abs(sum - area(ring)) < 0.5, `${name} : contour recoupé (${sum.toFixed(1)} / ${area(ring).toFixed(1)} m²)`)
}
// anneau de circulation : chaussée libre sur tout le tour, aux deux rayons
for (const radius of [11, 12.5]) for (let a = 0; a < 360; a += 2) {
  const x = CENTRE[0] + radius * Math.cos(a * Math.PI / 180), z = CENTRE[1] + radius * Math.sin(a * Math.PI / 180)
  assert.ok(inRing(ASPHALT, x, z), `hors chaussée à ${a}° (rayon ${radius})`)
  assert.equal(raisedAt(x, z), 0, `obstacle en relief à ${a}° (rayon ${radius})`)
}
assert.equal(raisedAt(CENTRE[0] + 6, CENTRE[1] - 3), 0.16, 'pelouse centrale')
import { RAISED as R2, lowered } from '../../src/boulogne/gambetta.ts'
// bordure abaissée au droit d'un passage, pleine hauteur loin de tout passage
const north = R2.find((r) => r.name === 'trottoir nord-ouest')
assert.ok(lowered(north, -219 + 662 / 20, 65 + 370 / 20) < 0.03, 'bordure abaissée')
assert.equal(lowered(north, -219 + 520 / 20, 65 + 200 / 20), 0.12, 'bordure pleine')
console.log('rond-point Gambetta : OK')
