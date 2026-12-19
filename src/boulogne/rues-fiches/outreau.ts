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
const tailles = (de: number, a: number): Fiche['objets'] => Array.from({ length: Math.floor((a - de) / 10) + 1 }, (_, i) => ['A', de + i * 10, 1] as ['A', number, number])
const moitie = (long: number, plus: Partial<Fiche> = {}, lampadaires = true): Releve => t(lampadaires ? lampes(-1, long) : [], deux(4), { rive: 'blanche', piste: sombre, ...plus })

export const SPLINGARD: Record<string, Record<number, Releve>> = {
  // campagne : accotements et fossés en herbe, lignes de rive blanches
  '1198_14133': { 2: t(lampes(-1, 89), deux(4), { rive: 'blanche' }) },
  '1198_14134': {
    12: t(lampes(-1, 70), deux(4), { rive: 'blanche', piste: null }),
    18: t(lampes(1, 20), deux(4), { rive: 'blanche' }),
    9: t(lampes(1, 214), deux(4), { rive: 'blanche', clotures: [[1, 'F', 0, 214]] }),
    0: moitie(86, { clotures: [[1, 'H', 0, 86]], objets: [...lampes(-1, 86), ...tailles(6, 86)] }), 15: moitie(94, {}, false),
  },
  '1198_14135': { 32: moitie(158, { objets: [...lampes(-1, 158), ...tailles(104, 156)], clotures: [[1, 'G', 0, 40], [1, 'W', 40, 80], [1, 'H', 80, 158]] }), 39: moitie(37), 40: moitie(159, {}, false), 14: t(lampes(-1, 35), deux(3), { piste: rouge('droite') }) },
  '1199_14135': {
    17: t(lampes(-1, 88), deux(4), { rive: 'blanche' }),
    // quartier des tours : piste rouge à droite, grand talus d'herbe
    54: t(lampes(-1, 150), [[1, 0, 150, 8]], { arbres: [[1, 8, 45, 9, 9, 1.9], [-1, 0, 40, 10, 9, 1.7]], largeur: 9, piste: { cote: 'droite', type: 'bande', largeur: 1.8, couleur: 'rouge' } }),
    20: t(lampes(-1, 18), [[1, 0, 18, 6]], { largeur: 7, caniveau: 'beton' }),
    29: t(lampes(-1, 117), [[1, 0, 117, 6]], { arbres: [[1, 0, 117, 10, 6.5, 1.7]], largeur: 6.5, rives: true }),
    5: t(lampes(-1, 89), [[1, 0, 89, 6]], { arbres: [[1, 0, 89, 12, 7, 1.6]], largeur: 6.5, rives: true }),
  },
  '1199_14136': {
    27: t(lampes(-1, 96), deux(4), { arbres: [[1, 4, 96, 11, 6, 1.8]], largeur: 6.5, piste: rouge('droite'), clotures: [[-1, 'H', 0, 96]] }),
    28: t(lampes(-1, 41), deux(4), { arbres: [[-1, 4, 41, 13, 7, 1.5], [1, 6, 41, 14, 7, 1.5]], largeur: 6.5 }),
  },
  // entrée de ville : piste rouge à gauche, barrières bleues au carrefour
  '1200_14136': {
    57: t([...lampes(1, 179), ...Array.from({ length: 12 }, (_, i) => ['G', 4 + i * 2.4, -1] as ['G', number, number]), ...Array.from({ length: 12 }, (_, i) => ['G', 4 + i * 2.4, 1] as ['G', number, number])],
      [[-1, 90, 179, 4]], { arbres: [[-1, 90, 170, 12, 5.5, 1.2]] }),
  },
}

// Chemin d'Écault : chemin de campagne. Cultures vertes en bandes larges, piquets et fils, haies ; au village murs et poteaux (Street View 2013 à 2023, 62 points).
const champ = (gauche: number, droite: number, long: number, clotures: NonNullable<Fiche['clotures']> = [], objets: Fiche['objets'] = []): Releve =>
  ({ fiche: { sansPassages: true, objets, clotures, herbe: [[-1, 0, long, gauche], [1, 0, long, droite]] } })

// chemin de terre du milieu (photos d'avril 2023) : flaques et nids-de-poule ; enrobé rapiécé à l'ouest et au sud
const terre = (r: Releve, usure: NonNullable<Fiche['usure']>): Releve => ({ chaussee: { matiere: 'terre' }, fiche: { ...r.fiche!, usure } })
const rapiece = (r: Releve, usure: NonNullable<Fiche['usure']> = []): Releve => ({ sol: 'enrobe', fiche: { ...r.fiche!, usure } })
// labour ou terre nue au-delà de l'accotement
const labour = (r: Releve, cote: number, de: number, a: number, large = 16): Releve => ({ ...r, fiche: { ...r.fiche!, herbe: [...r.fiche!.herbe!, [cote, de, a, large, 4, 'terre_battue']] } })
const labours = (r: Releve, long: number): Releve => labour(labour(r, -1, 0, long), 1, 0, long)

export const ECAULT: Record<string, Record<number, Releve>> = {
  '1199_14131': {
    6: labours(rapiece(champ(4, 4, 28)), 28), 3: labours(rapiece(champ(4, 4, 165), [[70, 150, 1.5, 0]]), 165), 1: labours(rapiece(champ(4, 4, 66)), 66),
    2: terre(champ(36, 36, 126), [[0, 126, 0.7, 0.3]]),
  },
  '1200_14132': {
    0: labour(terre(champ(36, 36, 550, [[1, 'F', 40, 440], [1, 'H', 440, 550]]), [[0, 210, 0.6, 0.5], [210, 480, 0.6, 2.8], [480, 550, 1.2, 1.5]]), -1, 210, 300),
    1: terre(champ(36, 36, 291, [[1, 'H', 0, 60], [1, 'F', 60, 240]]), [[0, 200, 2, 0.6], [200, 291, 1.5, 0]]),
  },
  '1200_14133': { 1: champ(8, 8, 100), 0: labour(labour(champ(3, 20, 561, [[1, 'F', 180, 560]]), -1, 380, 540), -1, 0, 120) },
  '1201_14134': {
    1: champ(3, 3, 657, [[1, 'F', 120, 320], [1, 'H', 330, 400], [-1, 'H', 360, 400], [1, 'M', 400, 440], [1, 'M', 560, 600]],
      [['P', 460, -1], ['P', 500, -1], ['P', 540, -1], ['PL', 580, -1]]),
  },
}

// Rue Jules Massenet (D236) : accotements d'herbe et chemin piéton stabilisé beige d'un seul côté (photo aérienne IGN et Street View, 2013 à 2023).
function massenet(long: number, chemin: 1 | -1, clotures: NonNullable<Fiche['clotures']> = [], objets: Fiche['objets'] = []): Releve {
  return { rive: 'blanche', [chemin > 0 ? 'droite' : 'gauche']: { aucun: true }, fiche: { objets, clotures, herbe: [[-1, 0, long, 6], [1, 0, long, 6], [chemin, 0, long, 1.1], [chemin, 0, long, 2.4, 1.2, 'terre_battue']] } }
}
// le même chemin, que l'IGN dessine comme une petite route à côté de la chaussée
const chemin: Releve = { chaussee: { matiere: 'terre', largeur: 2.4, bord: 'herbe' }, trottoir: 'aucun', fiche: { sansPassages: true, objets: [], herbe: [[-1, 0, 600, 1.5], [1, 0, 600, 1.5]] } }
export const MASSENET: Record<string, Record<number, Releve>> = {
  '1198_14136': { 65: massenet(134, -1), 76: chemin },
  '1198_14135': {
    34: chemin, 36: chemin, 42: massenet(122, 1), 16: massenet(83, 1),
    17: massenet(90, 1, [[-1, 'H', 0, 90]]),
    18: massenet(77, 1, [], [['P', 20, -1], ['P', 60, -1]]),
    10: massenet(87, 1, [[-1, 'W', 0, 87]], [['P', 30, -1], ['PL', 70, -1]]),
    1: massenet(133, 1, [], [['L', 20, -1], ['L', 60, -1], ['L', 100, -1]]),
  },
  '1198_14134': { 40: chemin, 6: massenet(96, 1, [], [['L', 20, -1], ['L', 60, -1]]) },
}

// Chemin rural de Ningles (19/12/2026) : piste de terre claire à fossés à l'ouest (orthophoto seule, pas de Street View), chemin herbeux étroit au nord, enrobé gris usé à l'est (Street View avril 2023, points 8 à 18).
// Champs en bandes larges, labour au nord de la piste (à partir du point 3) et à l'est du chemin du nord ; AUCUNE haie ni arbre automatique (à replacer à la main).
// Positions relevées sur l'orthophoto du point 9 (20 px/m) puis projetées sur les tronçons : [type, s, côté, distance à l'axe, taille]
const FOSSE = 0.42 // teinte sombre de la terre battue : fossé humide
const fosses = (long: number, droite = 1.3, gauche = 0.6): NonNullable<Fiche['herbe']> => [[1, 0, long, droite, 0, 'terre_battue', FOSSE], [-1, 0, long, gauche, 0, 'terre_battue', FOSSE]]
const NINGLES_OUEST = labour({ chaussee: { matiere: 'gravier' }, fiche: { ...champ(36, 36, 348, [], [
  ['K', 13.4, -1, 3.2, 0.96], ['K', 10.5, -1, 3.2, 0.8], ['K', 8.4, -1, 3.3, 0.88],
  ['K', 9.7, 1, 4.4, 0.96], ['K', 7.4, 1, 5.3, 0.8], ['K', 5.8, 1, 6, 0.72], ['K', 4.3, 1, 6.7, 0.88],
]).fiche!, herbe: [...champ(36, 36, 348).fiche!.herbe!, [1, 0, 321, 1.3, 0, 'terre_battue', FOSSE], [1, 338, 348, 1.3, 0, 'terre_battue', FOSSE], [-1, 0, 348, 0.6, 0, 'terre_battue', FOSSE], [1, 321, 338, 2.6, 0, 'terre_battue', 1.1]], usure: [[0, 348, 0.5, 0.3]] } }, 1, 0, 240) // gravier clair vu sur l'orthophoto
const NINGLES_NORD: Releve = { ...labour(rapiece(champ(36, 36, 246, [], [
  ['K', 238.7, -1, 3.3, 0.96], ['K', 237.3, -1, 3.1, 0.8], ['K', 233.8, -1, 3, 1.04], ['K', 230.8, -1, 3, 0.8],
]), [[0, 246, 0.5, 0.3]]), 1, 100, 230), }
NINGLES_NORD.fiche!.herbe!.push([1, 0, 246, 1.2, 0, 'terre_battue', FOSSE])
// massif dense à gauche du chemin (orthophoto points 21 à 23), quelques arbres à droite tout au bout
NINGLES_NORD.fiche!.arbres = [[-1, 0, 60, 4, 2.4, 1.9], [-1, 0, 60, 5.5, 5.5, 1.6], [-1, 60, 130, 6, 3, 1.5], [1, 0, 35, 6, 3, 1.6]]
// carrefour des points 8 et 9 : plateforme d'enrobé au nord de la route est, poteau d'incendie entre deux arceaux rouges (Street View avril 2023)
const NINGLES_EST = rapiece(champ(36, 36, 263, [], [
  ['K', 259.9, 1, 11, 0.96], ['K', 257.8, 1, 11, 0.8], ['K', 256, 1, 8.3, 0.88], ['K', 255.7, 1, 7.8, 1.12], ['K', 257.7, 1, 8.9, 0.72],
  ['I', 259.5, 1, 5.8], ['Q', 257.9, 1, 5.8], ['Q', 261.1, 1, 5.8],
]), [[0, 263, 0.6, 0.5]])
NINGLES_EST.fiche!.hachures = [[254, 5.6, 262.5, 5.6, 6.8, 'asphalte'], [262.1, 6, 261.8, 2.5, 0.8], [260.7, 5.5, 260, 2.5, 0.8], [258.5, 5.2, 257.9, 2.5, 0.8], [256.4, 5, 255.7, 2.5, 0.8]] // zone hachurée de la plateforme, relevée sur l'orthophoto
NINGLES_EST.fiche!.herbe!.push(...fosses(250, 0.8, 0.8))
const ch = (r: Releve): Releve => ({ ...r, fiche: { ...r.fiche!, champs: true } })
export const NINGLES: Record<string, Record<number, Releve>> = {
  '1197_14134': { 0: ch(rapiece(champ(36, 36, 6, [], [['K', 1.9, 1, 8.9, 0.8], ['K', 0.6, 1, 9.6, 1.12]]))), 1: ch(NINGLES_OUEST), 2: ch(NINGLES_NORD) },
  '1198_14134': { 36: ch(NINGLES_EST), 37: { chaussee: { matiere: 'terre', largeur: 2 }, trottoir: 'aucun', fiche: { sansPassages: true, objets: [], herbe: [] } }, 45: ch(rapiece(champ(36, 36, 96), [[0, 96, 0.6, 0.5]])) },
}
