// Périmètre du chantier « remparts » : enveloppe des remparts élargie de 12 m. &remparts=non : revoir avant le chantier.
const RING: Array<[number, number]> = [[469.9, 93.3], [471.3, 90.8], [497.2, 57.5], [529.7, 16.3], [693.9, -159.6], [742.0, -206.5], [757.3, -209.8], [760.0, -208.8], [878.5, -107.0], [945.0, -40.5], [952.9, 60.0], [898.1, 132.5], [790.0, 260.4], [712.2, 336.3], [709.9, 337.7], [707.2, 336.9], [577.3, 234.9], [501.8, 156.1], [486.1, 136.2], [480.7, 126.5], [470.1, 95.9]]
export const REMPARTS_SECTORS = ['1203_14140', '1203_14141', '1204_14140', '1204_14141']
export const rempartsOff = () => typeof location !== 'undefined' && location.search.includes('remparts=non')
export function inRemparts(x: number, z: number) {
  return RING.reduce((c, a, i) => { const b = RING[(i + 1) % RING.length]!; return (a[1] > z) !== (b[1] > z) && x < a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) ? !c : c }, false)
}
