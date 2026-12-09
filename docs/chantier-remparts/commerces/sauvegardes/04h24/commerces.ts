// Commerces documentés des remparts (agent « commerces »). Rien d'inventé : chaque entrée cite sa référence.
import * as THREE from 'three'
import type { Sector } from './data.ts'

export function commerceSigns(_sector: Sector, _envMap: THREE.Texture | null): THREE.Object3D[] { return [] }
export const commerceObstacles = (_sector: string): Array<[number, number, number]> => []
