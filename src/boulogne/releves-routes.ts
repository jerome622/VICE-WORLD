// Haute-Ville : revêtements relevés rue par rue sur Street View (juin 2025 sauf mention), seulement là où la donnée IGN/OSM ne dit pas ou se trompe.
// Clé : secteur -> index du tronçon dans <secteur>.json (champ roads). Tout ce qui n'est pas listé garde la règle automatique.
// Statuts et sources : docs/ROUTES-SUIVI.md section 8. &routes=non : ancien rendu.
export type Releve = { enrobeM?: number; sol?: 'paves' | 'enrobe'; trottoir?: 'paves' | 'brique' | 'enrobe' }
export const RELEVES: Record<string, Record<number, Releve>> = {
  '1203_14141': {
    101: { sol: 'paves', trottoir: 'paves' }, // rue Guyale : pavés de grès de mur à mur, trottoir surélevé en pavés (SV avril 2023)
    15: { sol: 'paves', trottoir: 'paves' }, // rue du Cloître : pavés de mur à mur, pas de trottoir dallé (IGN disait enrobé)
    7: { sol: 'paves', trottoir: 'brique' }, // rue de Pressy : trottoir en dalles rouge-brun
    89: { trottoir: 'paves' }, // rue de Campaigno : pavés de mur à mur (SV juin 2025, juil. 2015)
    73: { trottoir: 'paves' }, // rue Henry : pavés des deux côtés
    46: { trottoir: 'paves' }, // parvis Notre-Dame : pavés de façade à façade
  },
  '1204_14141': {
    40: { trottoir: 'brique' }, // impasse de la rue de Lille, devant le 72 : dalles rouge-brun (SV juin 2025)
    42: { trottoir: 'paves' }, // rue du Château : pavés, trottoir étroit ou absent (SV juin 2025 ; la photo montre aussi un bout de brique à droite, non reproduit)
    76: { sol: 'paves', enrobeM: 10 }, // rue d'Hautefeuille : enrobé sur les ~10 premiers mètres depuis l'angle de la rue Saint-Martin, puis pavés (SV juin 2025, longueur estimée)
    41: { trottoir: 'paves' }, // rue de la Balance : pavés de mur à mur (SV avr. 2023, mai 2018, août 2013)
    49: { trottoir: 'paves' }, // rue de Bernet : pavés des deux côtés
    77: { sol: 'enrobe', trottoir: 'enrobe' }, // rue Saint-Martin : enrobé gris, trottoir étroit en enrobé (SV juin 2025)
  },
}
// Communes hors Haute-Ville (lot 5, agent 21) : l'asphalte est le défaut (Street View : enrobé gris partout dans l'échantillon) ; seules les exceptions observées sont listées ici.
Object.assign(RELEVES, {
  '1206_14150': {
    4: { trottoir: 'paves' }, // Wimille, rue de Ledinghen devant l'église : trottoir en pavés de grès, chaussée enrobée, passage piéton (SV juin 2025) ; côté du trottoir ESTIMÉ
  },
})
export const ROUTES_OFF = typeof location !== 'undefined' && location.search.includes('routes=non')

// Sols : segments [ax, az, bx, bz, rayon, trottoirs] où le sol (texture sol4/mat4, classes estimées) est rendu en pavés ; trottoirs = 1 : trottoirs et dalles aussi.
// Relevé Street View (avril 2023 / juin 2025) : placette Guyale et parking des Échevins en pavés (la donnée disait « minéral indéterminé » = aplat gris) ; rue Henry pavés des deux côtés ; rue du Château, rue de Campaigno et rue de la Balance en pavés de mur à mur (SV juin 2025, avr. 2023, juil. 2015), peu ou pas de trottoir.
export const ZONES_PAVES: Record<string, number[][]> = ROUTES_OFF ? {} : {
  '1203_14141': [[606, 136, 606, 136, 14, 0], [718, 232, 718, 232, 22, 0], [688.7, 101.3, 712.5, 141.7, 4, 1], [658, 202.3, 667.9, 191.9, 3.5, 1], [667.9, 191.9, 684, 176.6, 3.5, 1], [684, 176.6, 700.2, 156.5, 3.5, 1]],
  '1204_14141': [[805.4, -29.5, 826, -5.4, 3.5, 1], [826, -5.4, 849.1, 21.6, 3.5, 1], [849.1, 21.6, 856.7, 29.3, 3.5, 1], [764.9, 9.6, 771.9, 18.1, 3, 1], [771.9, 18.1, 779.5, 28, 3, 1], [779.5, 28, 787.1, 37.5, 3, 1], [787.1, 37.5, 815.9, 74.1, 3, 1]],
}
