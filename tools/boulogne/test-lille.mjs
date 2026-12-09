// pilote rue de Lille : sol plat sur la partie piétonne, matières limitées aux bâtiments relevés
import assert from 'node:assert/strict'
import { lilleAt, lilleBands, lilleFacade } from '../../src/boulogne/lille.ts'

assert.ok(lilleAt('1203_14141', 730.9, 56.7))
assert.ok(!lilleAt('1204_14141', 831, -50), 'partie ouverte aux voitures inchangée')
assert.ok(!lilleAt('1202_14141', 730.9, 56.7), 'autres secteurs inchangés')
for (const [a, b, z] of [[-3.6, 3.6, 70], [-3, 3, 20], [-1.5, 1.5, 60], [-6, 2, 70]]) {
  const bands = lilleBands(a, b, z)
  assert.equal(bands[0][1], a)
  assert.equal(bands.at(-1)[2], b)
  for (let i = 1; i < bands.length; i++) assert.equal(bands[i][1], bands[i - 1][2], 'ni trou ni recouvrement')
  assert.ok(bands.every(([, u, v]) => v > u))
}
assert.ok(lilleFacade('1204_14141', 184))
assert.equal(lilleFacade('1203_14141', 184), undefined)
console.log('rue de Lille : OK')
