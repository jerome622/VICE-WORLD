// Fiches des rues d'Outreau, relevées rue par rue. Boulevard Raymond Splingard : 39 points tous les 40 m, deux sens, Street View 2019 à 2025.
// Positions des lampadaires et largeurs : estimées à quelques mètres. Suivi : docs/RUES-VISUEL.md.
import type { Fiche, Releve } from '../releves-routes.ts'

type Plus = Partial<Fiche> & { rive?: 'blanche'; piste?: Releve['piste'] | null }
const lampes = (cote: number, long: number): Fiche['objets'] => Array.from({ length: Math.ceil((long - 8) / 40) }, (_, i) => ['L', 8 + i * 40, cote] as ['L', number, number])
// herbe : [côté, de, à, largeur] ; `piste: null` retire une piste relevée par erreur
function t(objets: Fiche['objets'], herbe: NonNullable<Fiche['herbe']> = [], { rive, piste, ...plus }: Plus = {}): Releve {
  return { ...(rive ? { rive } : {}), ...(piste !== undefined ? { piste: piste ?? undefined } : {}), fiche: { objets, herbe, ...plus } } as Releve
}
const deux = (large: number): NonNullable<Fiche['herbe']> => [[-1, 0, 600, large], [1, 0, 600, large]]
const rouge = (cote: 'gauche' | 'droite'): Releve['piste'] => ({ cote, type: 'separee', largeur: 1.8, couleur: 'rouge', force: true })
const sombre: Releve['piste'] = { cote: 'droite', type: 'bande', largeur: 1.5 }
// boulevard à deux chaussées : piste à droite du sens de marche, terre-plein en herbe ; une seule des deux chaussées porte les lampadaires
const moitie = (long: number, plus: Partial<Fiche> = {}, lampadaires = true): Releve => t(lampadaires ? lampes(-1, long) : [], deux(4), { rive: 'blanche', piste: sombre, ...plus })

export const SPLINGARD: Record<string, Record<number, Releve>> = {
  // campagne : accotements et fossés en herbe, lignes de rive blanches
  '1198_14133': { 2: t(lampes(-1, 89), deux(4), { rive: 'blanche' }) },
  '1198_14134': {
    12: t(lampes(-1, 70), deux(4), { rive: 'blanche', piste: null }),
    18: t(lampes(1, 20), deux(4), { rive: 'blanche' }),
    9: t(lampes(1, 214), deux(4), { rive: 'blanche', clotures: [[1, 'F', 0, 214]] }),
    0: moitie(86, { clotures: [[1, 'H', 0, 86]] }), 15: moitie(94, {}, false),
  },
  '1198_14135': { 32: moitie(158, { clotures: [[1, 'G', 0, 40], [1, 'W', 40, 80], [1, 'H', 80, 158]] }), 39: moitie(37), 40: moitie(159, {}, false), 14: t(lampes(-1, 35), deux(3), { piste: rouge('droite') }) },
  '1199_14135': {
    17: t(lampes(-1, 88), deux(4), { rive: 'blanche' }),
    // quartier des tours : piste rouge à droite, grand talus d'herbe
    54: t(lampes(-1, 150), [[1, 0, 150, 8]], { largeur: 9, piste: { cote: 'droite', type: 'bande', largeur: 1.8, couleur: 'rouge' } }),
    20: t(lampes(-1, 18), [[1, 0, 18, 6]], { largeur: 7, caniveau: 'beton' }),
    29: t(lampes(-1, 117), [[1, 0, 117, 6]], { largeur: 6.5, rives: true }),
    5: t(lampes(-1, 89), [[1, 0, 89, 6]], { largeur: 6.5, rives: true }),
  },
  '1199_14136': {
    27: t(lampes(-1, 96), deux(4), { largeur: 6.5, piste: rouge('droite'), clotures: [[-1, 'H', 0, 96]] }),
    28: t(lampes(-1, 41), deux(4), { largeur: 6.5 }),
  },
  // entrée de ville : piste rouge à gauche, barrières bleues au carrefour
  '1200_14136': {
    57: t([...lampes(1, 179), ...Array.from({ length: 12 }, (_, i) => ['G', 4 + i * 2.4, -1] as ['G', number, number]), ...Array.from({ length: 12 }, (_, i) => ['G', 4 + i * 2.4, 1] as ['G', number, number])],
      [[-1, 90, 179, 4]]),
  },
}
