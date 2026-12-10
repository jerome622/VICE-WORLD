// Haute-Ville : revêtements relevés rue par rue sur Street View (juin 2025 sauf mention), seulement là où la donnée IGN/OSM ne dit pas ou se trompe.
// Clé : secteur -> index du tronçon dans <secteur>.json (champ roads). Tout ce qui n'est pas listé garde la règle automatique.
// Statuts et sources : docs/ROUTES-SUIVI.md section 8. &routes=non : ancien rendu.
export type Releve = { sol?: 'paves' | 'enrobe'; trottoir?: 'paves' | 'brique' | 'enrobe' }
export const RELEVES: Record<string, Record<number, Releve>> = {
  '1203_14141': {
    101: { sol: 'paves', trottoir: 'paves' }, // rue Guyale : pavés de grès de mur à mur, trottoir surélevé en pavés (SV avril 2023)
    15: { sol: 'paves', trottoir: 'paves' }, // rue du Cloître : pavés de mur à mur, pas de trottoir dallé (IGN disait enrobé)
    7: { sol: 'paves', trottoir: 'brique' }, // rue de Pressy : trottoir en dalles rouge-brun
    73: { trottoir: 'paves' }, // rue Henry : pavés des deux côtés
    46: { trottoir: 'paves' }, // parvis Notre-Dame : pavés de façade à façade
  },
  '1204_14141': {
    49: { trottoir: 'paves' }, // rue de Bernet : pavés des deux côtés
    77: { sol: 'enrobe', trottoir: 'enrobe' }, // rue Saint-Martin : enrobé gris, trottoir étroit en enrobé (SV juin 2025)
  },
}
export const ROUTES_OFF = typeof location !== 'undefined' && location.search.includes('routes=non')
