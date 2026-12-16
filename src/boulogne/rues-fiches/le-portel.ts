// Fiches de rue relevées une par une (orthophoto IGN et Street View des deux sens). Voir docs/RUES-VISUEL.md.
// cote : -1 gauche, +1 droite dans le sens des points ; s : mètres depuis le début du tronçon. Positions et largeurs ESTIMÉES d'après les vues.
import type { Releve } from '../releves-routes.ts'

// trottoirs étroits en enrobé des deux côtés, posés même quand la façade est proche
const COTE = { largeur: 1.3, force: true } as const

// Rue Saint-Michel (Le Portel puis Outreau), Street View avril 2023
export const SAINT_MICHEL: Record<string, Record<number, Releve>> = {
  '1198_14137': {
    83: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.4, caniveau: 'paves', stationnement: [[1, 8, 150]], objets: [['M', 28, -1], ['P', 52, 1], ['M', 70, -1], ['M', 100, 1], ['M', 135, -1], ['T', 108, -1], ['B', 108, 1], ['B', 111, 1], ['B', 114, 1], ['PL', 150, 1]] } },
  },
  '1198_14136': {
    14: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.4, caniveau: 'paves', stationnement: [[-1, 6, 78]], objets: [['P', 20, -1], ['M', 40, 1], ['M', 68, 1]] } },
    25: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.2, caniveau: 'beton', objets: [['PL', 8, -1], ['PL', 45, -1], ['P', 70, -1], ['P', 88, -1], ['P', 108, -1], ['PL', 124, 1]] } },
    40: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.2, caniveau: 'beton', objets: [['PL', 30, -1]] } },
    54: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.2, caniveau: 'beton', objets: [['PL', 30, 1]] } },
    50: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.2, caniveau: 'beton', objets: [['PL', 45, -1], ['P', 68, -1]] } },
  },
  '1198_14135': {
    23: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.2, caniveau: 'beton', objets: [['P', 8, 1], ['PL', 30, 1], ['PL', 68, 1], ['P', 108, 1], ['P', 126, 1]] } },
    41: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.2, caniveau: 'beton', objets: [['P', 35, -1], ['P', 52, 1], ['G', 64, 1], ['G', 68, 1], ['P', 75, 1], ['PL', 85, 1], ['PL', 112, 1]] } },
    3: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 5.6, caniveau: 'beton', rives: true, objets: [['PL', 8, -1], ['G', 28, 1], ['G', 32, 1], ['PL', 48, -1], ['P', 70, 1]] } },
  },
  '1199_14135': {
    24: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { largeur: 6, caniveau: 'beton', rives: true, stationnement: [[1, 90, 170]], objets: [['PL', 72, 1], ['S', 80, 1], ['PL', 120, 1], ['P', 125, 1], ['PL', 165, 1], ...[169, 171, 173, 175, 177].flatMap((s) => [['C', s, -1], ['C', s, 1]] as Array<['C', number, number]>), ['PL', 206, 1]] } },
    55: { fiche: { largeur: 6, caniveau: 'beton', objets: [['PL', 18, -1]] } },
    56: { fiche: { largeur: 6, caniveau: 'beton', objets: [] } },
    20: { fiche: { largeur: 7, caniveau: 'beton', objets: [] } },
  },
}
