// Fiches de rue relevées une par une (orthophoto IGN et Street View des deux sens). Voir docs/RUES-VISUEL.md.
// cote : -1 gauche, +1 droite dans le sens des points ; s : mètres depuis le début du tronçon. Positions et largeurs ESTIMÉES d'après les vues.
import type { Releve } from '../releves-routes.ts'

// trottoirs étroits en enrobé des deux côtés, posés même quand la façade est proche
const COTE = { largeur: 1.3, force: true } as const

// Rue Saint-Michel (Le Portel puis Outreau), Street View avril 2023
export const SAINT_MICHEL: Record<string, Record<number, Releve>> = {
  '1198_14137': {
    83: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[28, -1, 3.2], [45, 1, 6]], clotures: [[-1, 'B', 4, 18], [1, 'M', 36, 60], [-1, 'H', 62, 84], [1, 'H', 72, 80], [-1, 'H', 106, 118]], largeur: 5.4, caniveau: 'paves', stationnement: [[1, 8, 150]], objets: [['M', 28, -1], ['P', 52, 1], ['M', 70, -1], ['M', 100, 1], ['M', 135, -1], ['T', 108, -1], ['B', 108, 1], ['B', 111, 1], ['B', 114, 1], ['PL', 150, 1]] } },
  },
  '1198_14136': {
    14: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { clotures: [[1, 'D', 62, 76]], largeur: 5.4, caniveau: 'paves', stationnement: [[-1, 6, 78]], objets: [['P', 20, -1], ['M', 40, 1], ['M', 68, 1]] } },
    25: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { clotures: [[-1, 'H', 24, 58], [1, 'H', 30, 100], [-1, 'C', 60, 90], [-1, 'M', 100, 116], [1, 'M', 106, 126]], largeur: 5.2, caniveau: 'beton', objets: [['PL', 8, -1], ['PL', 45, -1], ['P', 70, -1], ['P', 88, -1], ['P', 108, -1], ['PL', 124, 1]] } },
    40: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[8, 1, 6], [6, -1, 3.2], [32, 1, 3]], clotures: [[-1, 'B', 6, 26], [1, 'H', 10, 34]], largeur: 5.2, caniveau: 'beton', objets: [['PL', 30, -1]] } },
    54: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[36, -1, 3.2]], clotures: [[1, 'W', 20, 60], [-1, 'H', 6, 42]], largeur: 5.2, caniveau: 'beton', objets: [['PL', 30, 1]] } },
    50: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[38, 1, 3.2]], clotures: [[-1, 'H', 20, 58], [1, 'W', 20, 44], [-1, 'C', 8, 18], [1, 'M', 58, 72], [-1, 'H', 58, 70]], largeur: 5.2, caniveau: 'beton', objets: [['PL', 45, -1], ['P', 68, -1]] } },
  },
  '1198_14135': {
    23: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[154, 1, 3.5]], herbe: [[-1, 0, 40, 6]], clotures: [[1, 'M', 20, 46], [-1, 'M', 60, 90], [1, 'G', 60, 76], [-1, 'H', 100, 130], [1, 'C', 104, 116], [1, 'M', 120, 140], [-1, 'M', 142, 164], [1, 'H', 144, 162]], largeur: 5.2, caniveau: 'beton', objets: [['P', 8, 1], ['PL', 30, 1], ['PL', 68, 1], ['P', 108, 1], ['P', 126, 1]] } },
    41: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[86, -1, 6]], clotures: [[-1, 'H', 20, 56], [-1, 'H', 60, 96], [1, 'V', 100, 126]], largeur: 5.2, caniveau: 'beton', objets: [['P', 35, -1], ['P', 52, 1], ['G', 64, 1], ['G', 68, 1], ['P', 75, 1], ['PL', 85, 1], ['PL', 112, 1]] } },
    3: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { herbe: [[1, 4, 74, 6]], velos: [[12, 1]], clotures: [[-1, 'M', 16, 32], [-1, 'G', 56, 74]], largeur: 5.6, caniveau: 'beton', rives: true, objets: [['PL', 8, -1], ['G', 28, 1], ['G', 32, 1], ['PL', 48, -1], ['P', 70, 1]] } },
  },
  '1199_14135': {
    24: { trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche: { garages: [[112, 1, 4], [150, 1, 3.5], [206, 1, 18]], herbe: [[-1, 4, 166, 9], [-1, 180, 250, 7], [1, 4, 90, 6], [1, 226, 250, 4]], passage: { s: 172.9, long: 8.4, haut: 4 }, arbres: [[-1, 4, 100, 5, 7.5, 1.7, 6]], velos: [[30, -1], [150, -1], [228, -1]], clotures: [[1, 'G', 4, 88], [1, 'W', 100, 165], [1, 'W', 190, 214]], largeur: 5.6, caniveau: 'beton', rives: true, stationnement: [[1, 90, 170]], objets: [['PL', 72, 1], ['S', 80, 1], ['PL', 120, 1], ['P', 125, 1], ['PL', 165, 1], ['PL', 206, 1]] } },
    55: { fiche: { herbe: [[-1, 0, 28, 5]], largeur: 6, caniveau: 'beton', objets: [['PL', 18, -1]] } },
    56: { fiche: { largeur: 6, caniveau: 'beton', objets: [] } },
    20: { fiche: { largeur: 7, caniveau: 'beton', objets: [] } },
  },
}

// Chemin de Gravois (Outreau / Équihen), Street View 2024 : campagne, aucun passage piéton sur les vues ; grands lampadaires au nord.
const G = (objets: NonNullable<Releve['fiche']>['objets'] = [], plus: Partial<NonNullable<Releve['fiche']>> = {}, long = 600): Releve => ({ fiche: { sansPassages: true, objets, herbe: [[-1, 0, long, 6], [1, 0, long, 6]], ...plus } })
export const GRAVOIS: Record<string, Record<number, Releve>> = {
  '1198_14133': {
    4: G([['L', 10, -1]], { clotures: [[1, 'F', 0, 20]], panneaux: [[3, 1, ['BOULOGNE', 'Service des Mines C.A.T.']]] }), 5: G(), 8: G(), 9: G(), 10: G([['L', 20, -1], ['L', 60, -1], ['L', 100, -1]]), 11: G([['L', 30, -1], ['L', 70, -1]], { clotures: [[-1, 'F', 0, 80]], herbe: [[-1, 0, 600, 6], [1, 0, 600, 16, 0, 'terre_battue']] }),
    15: G([['L', 28, -1]]), 17: G(), 20: G([['L', 40, -1], ['L', 90, -1]]), 22: G(), 23: G(),
  },
  '1199_14131': { 4: G() },
  '1199_14132': { 0: G() },
}

// zones à dégager (x, z, rayon) : végétation automatique d'un secteur voisin qui mord sur une rue à fiche
export const DEGAGE: Array<[number, number, number]> = [[-1770, 2851, 9], [-1756, 2850.5, 4.5]]

// herbe non fauchée des accotements (Chemin de Gravois, points de relevé tous les 40 m)
export const HERBE_HAUTE: Array<[number, number]> = [[-1940, 3810], [-1931, 3856], [-1913, 3904], [-1898, 3941], [-1881, 3977], [-1871, 4001], [-1857, 4039], [-1843, 4076], [-1829, 4113], [-1812, 4158], [-1798, 4196], [-1784, 4233], [-1771, 4271], [-1758, 4309], [-1737, 4369], [-1725, 4407], [-1714, 4446], [-1706, 4485], [-1699, 4524], [-1692, 4578], [-1689, 4617], [-1685, 4657], [-1682, 4697], [-1678, 4737], [-1674, 4777], [-1669, 4816], [-1663, 4856], [-1658, 4896], [-1653, 4935], [-1646, 4975], [-1634, 5013], [-1618, 5050], [-2714, 2983], [-2675, 2990], [-2635, 2996], [-2596, 3000], [-2556, 2993]]
// passages piétons dessinés par les données sur des voies voisines, absents de Street View
export const SANS_PASSAGES: Array<[number, number, number]> = [[-1931.5, 3856.6, 60], [-1940.3, 3810.1, 60]]

// Rue du Cap (Le Portel), Street View juin 2019 et avril 2023 : chemin étroit sans marquage vers le phare, puis village.
type F = NonNullable<Releve['fiche']>
const cap = (long: number, plus: Partial<F> = {}): Releve => ({ chaussee: { matiere: 'enrobe', bord: 'herbe' }, fiche: { sansPassages: true, objets: [], herbe: [[-1, 0, long, 7], [1, 0, long, 7]], ...plus } })
const rochers = (cote: number, ...s: number[]): F['objets'] => s.map((v) => ['R', v, cote])
const bourg = (fiche: F): Releve => ({ trottoir: 'enrobe', gauche: COTE, droite: COTE, fiche })

export const CAP: Record<string, Record<number, Releve>> = {
  '1196_14135': {
    0: cap(59, { clotures: [[-1, 'M', 0, 59], [-1, 'H', 0, 59], [1, 'R', 0, 59]] }),
    9: cap(151, { clotures: [[-1, 'M', 110, 151], [-1, 'H', 110, 151], [-1, 'R', 80, 110], [1, 'R', 0, 151]], objets: rochers(-1, 8, 14, 22, 44, 52, 60, 68) }),
  },
  '1197_14135': {
    8: cap(321, { clotures: [[1, 'M', 4, 90], [1, 'H', 4, 90], [-1, 'F', 0, 110]], herbe: [[-1, 0, 150, 16, 0, 'terre_battue'], [-1, 150, 321, 8], [1, 0, 130, 8], [1, 130, 180, 16, 0, 'terre_battue'], [1, 180, 321, 8]], objets: rochers(1, 96, 101, 107, 113) }),
    0: cap(57, { clotures: [[1, 'F', 0, 57]] }),
    1: cap(285, { clotures: [[1, 'H', 6, 285], [-1, 'F', 0, 170], [-1, 'W', 172, 250], [-1, 'M', 250, 285]] }),
  },
  '1197_14136': {
    51: { fiche: { sansPassages: true, objets: [], clotures: [[-1, 'M', 0, 58], [1, 'H', 0, 58]], herbe: [[-1, 0, 58, 5]] } },
    49: bourg({ objets: [['L', 20, -1], ['L', 55, -1]], clotures: [[-1, 'C', 4, 40]] }),
  },
  '1198_14136': {
    68: bourg({ objets: [['L', 20, 1], ['L', 60, 1]], clotures: [[1, 'M', 10, 40], [-1, 'W', 40, 70]] }),
  },
}

// Boulevard de la Liberté, partie sud (Outreau puis Le Portel), Street View juin 2025, deux sens : pointillés le long des bords, herbe puis trottoir décalé.
type H = NonNullable<F['herbe']>
type C = NonNullable<F['clotures']>
// côté : herbe, trottoir d'enrobé en retrait, herbe
const bande = (long: number): H => [-1, 1].flatMap((c): H => [[c, 0, long, 2, 0.7], [c, 0, long, 1.6, 2.7, 'allee'], [c, 0, long, 5, 4.3]])
const lib = (long: number, clotures: C = [], plus: Partial<F> = {}): Releve => ({ trottoir: 'aucun', axe: false, chaussee: { largeur: 7 }, fiche: { rives: true, objets: [['L', long / 2, -1]], herbe: bande(long), clotures, ...plus } })
const parc = (long: number): C[number] => [-1, 'G', 0, long, 3.2]
const haie = (long: number): C[number] => [1, 'H', 0, long, 3]
const glissieres = (de: number, a: number): C => [[-1, 'Q', de, a], [1, 'Q', de, a]]

export const LIBERTE: Record<string, Record<number, Releve>> = {
  '1198_14136': {
    47: lib(83, [parc(83), [1, 'W', 0, 83, 3]]),
    45: lib(105, [haie(105)], { velos: [[55, 1], [90, -1]] }),
    38: lib(40, [parc(40), haie(40)]),
    1: lib(31, [parc(31), [1, 'H', 9, 31, 3]]),
    22: lib(53, [[1, 'H', 0, 44, 3]]),
    18: lib(93, [haie(93)]),
    4: lib(34, [[1, 'B', 0, 34, 3]]),
  },
  '1198_14135': { 15: lib(102, [...glissieres(40, 102), parc(102)]) },
  '1199_14135': {
    33: lib(105, [...glissieres(0, 30), haie(105)]),
    19: { fiche: { objets: [['A', 15, -1], ['A', 28, 1], ['A', 40, -1], ['A', 52, 1]], herbe: [[-1, 0, 61, 6], [1, 0, 61, 6]] } },
  },
  '1199_14137': {
    55: lib(193, [[-1, 'D', 130, 193, 3], [1, 'C', 60, 180, 3]], { rives: true, objets: [['L', 40, -1], ['L', 90, -1], ['L', 150, -1]], arbres: [[1, 2, 130, 9, 6.5, 1.5]] }),
  },
}

// Suite du boulevard (juin 2025, avril 2023) : mail planté d'arbres étroits, village, allée verte, platanes taillés puis peupliers vers Boulogne.
const mail = (long: number): Releve => ({ trottoir: 'aucun', axe: false, chaussee: { largeur: 6.5, matiere: 'enrobe' }, fiche: { objets: [['L', long / 2, 1]], herbe: bande(long), arbres: [[-1, 4, long, 13, 4.6, 1.1, 6], [1, 10, long, 13, 4.6, 1.1, 6]] } })
const village = (long: number, cotes: number[] = [-1]): Releve => ({ trottoir: 'enrobe', gauche: COTE, droite: COTE, axe: false, chaussee: { matiere: 'enrobe' }, fiche: { objets: Array.from({ length: Math.floor(long / 35) + 1 }, (_, i): F['objets'][number] => ['P', 6 + i * 35, 1]).filter((o) => o[1] < long), arbres: cotes.map((c) => [c, 8, long, 14, 4.2, 1.2] as const).map((a) => [...a]) as NonNullable<F['arbres']> } })
const allee = (long: number, plus: Partial<F> = {}): Releve => ({ trottoir: 'aucun', axe: false, chaussee: { largeur: 6.5 }, fiche: { objets: [['L', long / 2, -1]], herbe: bande(long), clotures: [haie(long), [-1, 'H', 0, long, 3]], arbres: [[-1, 4, long, 12, 4.6, 1.2, 0], [1, 10, long, 12, 4.6, 1.2, 0]], ...plus } })
const tetards = (long: number): Releve => lib(long, [haie(long)], { rives: undefined, objets: Array.from({ length: Math.floor((long - 4) / 12) + 1 }, (_, i): F['objets'][number] => ['A', 4 + i * 12, 1]) })
const peupliers = (long: number): Releve => ({ trottoir: 'enrobe', gauche: COTE, axe: false, fiche: { objets: [['P', long / 2, -1]], herbe: [[1, 0, long, 10]], arbres: [[1, 6, long, 18, 6, 2, 6]] } })

Object.assign(LIBERTE['1199_14137']!, { 41: mail(90), 49: mail(42), 33: mail(117), 15: mail(56), 0: mail(92) })
LIBERTE['1200_14137'] = { 7: mail(95), 59: village(30), 37: village(70, [-1, 1]) }
LIBERTE['1200_14138'] = { 56: village(110), 52: village(105), 8: village(70, [-1, 1]), 70: village(55), 3: village(32), 18: allee(20), 61: allee(112, { rives: true, clotures: [[1, 'H', 0, 100, 3], [-1, 'H', 0, 100, 3]] }), 60: allee(66, { clotures: [[1, 'H', 10, 66, 3], [-1, 'H', 10, 66, 3]] }), 1: tetards(29) }
LIBERTE['1200_14139'] = { 39: tetards(117), 44: peupliers(20), 37: peupliers(113) }

// Rue du Cimetière (Le Portel), Street View avril 2023, 31 points : piste en béton à gauche, clôture à fils et champs au nord ; puis chemin ordinaire n° 105, étroit, entre champs verts et labours.
const champs = (long: number, plus: H = []): H => [[-1, 0, long, 36], [1, 0, long, 36], ...plus]
const labourer = (cote: number, de: number, a: number): H[number] => [cote, de, a, 16, 1.5, 'terre_battue', 0.62] // terre brune humide, au ras de l'herbe du bord
const chemin105 = (clotures: C, herbe: H, usure: NonNullable<F['usure']>): Releve => ({ chaussee: { matiere: 'enrobe', bord: 'herbe', largeur: 3.6 }, axe: false, trottoir: 'aucun', fiche: { sansPassages: true, objets: [], clotures, usure, herbe: champs(796, herbe) } })
export const CIMETIERE: Record<string, Record<number, Releve>> = {
  '1198_14132': {
    0: { trottoir: 'aucun', axe: false, rive: 'mixte', piste: { cote: 'gauche', type: 'separee', largeur: 2, materiau: 'beton', force: true }, fiche: { sansPassages: true, objets: [['N', 111, -1], ['U', 312, 1], ['N', 309, 1], ['Y', 205, -1], ['Y', 78, 1]], herbe: champs(398, [labourer(1, 150, 280), [1, 292, 360, 10, 0, 'asphalte']]), clotures: [[-1, 'F', 20, 340, 3.6], [1, 'F', 230, 290, 2.5], [1, 'X', 292, 360, 8.95], [1, 'H', 300, 360, 8.2]] } },
  },
  '1199_14132': { 1: chemin105([], [], []) },
  '1200_14132': {
    8: chemin105(
      [[-1, 'H', 0, 60, 2], [-1, 'H', 280, 330, 2], [1, 'H', 320, 370, 5], [1, 'F', 400, 480, 2.5], [-1, 'F', 480, 600, 2.5], [1, 'F', 480, 600, 2.5], [-1, 'H', 590, 660, 0.5], [-1, 'H', 640, 690], [-1, 'J', 676, 706, 3.2], [1, 'H', 690, 740, 3], [1, 'P', 612, 655, 0.8]],
      [labourer(1, 0, 40), labourer(1, 40, 400), labourer(-1, 130, 300)],
      [[0, 796, 0.7, 0.4], [180, 240, 1.5, 1.5], [700, 796, 2, 1.5]],
    ),
  },
}
