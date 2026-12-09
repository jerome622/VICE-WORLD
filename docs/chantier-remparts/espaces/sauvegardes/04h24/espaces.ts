// Espaces publics et patrimoine des remparts (agent « espaces ») : murs, escaliers, places, jardins, arbres, mobilier.
import type { Sector } from './data.ts'
import type { Mesh } from './batiments.ts'

export function espaces(_mesh: Mesh, _sector: Sector) {}
export const espacesObstacles = (_sector: string): Array<[number, number, number]> => []
