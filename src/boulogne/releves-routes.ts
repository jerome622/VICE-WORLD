// Haute-Ville : revêtements relevés rue par rue sur Street View (juin 2025 sauf mention), seulement là où la donnée IGN/OSM ne dit pas ou se trompe.
// Clé : secteur -> index du tronçon dans <secteur>.json (champ roads). Tout ce qui n'est pas listé garde la règle automatique.
// Statuts et sources : docs/ROUTES-SUIVI.md section 8. &routes=non : ancien rendu.
// Trottoir d'UN côté. `force` (avec `largeur`) : pose le trottoir relevé même sans bâtiment voisin, sur la place libre (jamais dans un bâtiment ni sur une autre chaussée). Gauche/droite = dans le sens des points du tronçon (s croissant) : côté +1 = droite. Le cap compas du tronçon se lit avec tools/boulogne/sens-troncon.mjs.
import { ECAULT, MASSENET, NINGLES, SPLINGARD } from './rues-fiches/outreau.ts'
import { CAP, CIMETIERE, GRAVOIS, LIBERTE, SAINT_MICHEL } from './rues-fiches/le-portel.ts'
export type Cote = { aucun?: true; largeur?: number; force?: true; materiau?: 'paves' | 'brique' | 'enrobe' | 'dalles' }
// Piste cyclable d'UN côté. `force` : la piste séparée est posée même sans trottoir naturel (sur la place libre, seulement entre `depuis` et `jusqua`). `depuis` / `jusqua` : la piste n'est relevée qu'entre ces distances (mètres depuis le début du tronçon). 'bande' : peinte sur la chaussée contre la bordure (largeur = bande peinte). 'separee' : surface propre au niveau du trottoir, entre la bordure et le trottoir, prise sur la largeur de trottoir libre (rien si ce côté n'a pas de trottoir).
export type Piste = { cote: 'gauche' | 'droite'; type: 'bande' | 'separee'; largeur?: number; jusqua?: number; depuis?: number; force?: true; materiau?: 'enrobe' | 'beton'; couleur?: 'rouge' | 'vert' | 'bleu' | 'naturel' }
// Largeur VISUELLE de la chaussée d'un tronçon (mission 26) : seule la peinture change (enrobé, bords, marquages), jamais Road.w ni les collisions, ni les obstacles, ni les trottoirs (restent à la limite physique).
// `largeur` : mètres ; appliquée seulement du côté sans trottoir (un côté avec trottoir garde son bord physique). Raccord : sur `raccord` mètres (6 par défaut) à chaque bout, la largeur rejoint celle du tronçon voisin (moyenne) quand un voisin touche ce bout.
// `matiere` : revêtement ('terre' = terre battue). `bord` : matière du bord laissé libre quand la chaussée est plus étroite que la donnée (rien par défaut : le terrain reste visible). `bandes` : nombre réel de bandes des passages piétons de ce tronçon.
export type Chaussee = { largeur?: number; matiere?: 'terre' | 'gravier' | 'enrobe' | 'paves' | 'rouge'; bord?: 'terre' | 'herbe' | 'gravillon' | 'aucun'; bordCote?: 'gauche' | 'droite'; bordLargeur?: number; bordJusqua?: number; raccord?: number; bandes?: number; sureleve?: number }
// Mission 28 : `largeur` peut dépasser la largeur physique (jusqu'à +6 m) : seule la peinture s'élargit, jamais Road.w ni les collisions ; un côté avec trottoir ou bande cyclable garde sa limite physique. `matiere: 'rouge'` = revêtement rouge-brun délavé (enrobe_rouge). `sureleve` (m, 0 à 0,06) : relève la chaussée peinte au-dessus d'un sol qui la masque.
// Fiche d'une rue comparée vue par vue : remplace le mobilier et le stationnement automatiques par ce qui a été observé.
// Objets : P poteau béton, PL poteau avec lampe, M lampe sur façade, B borne, G garde-corps, S panneau, T bac roulant, L grand lampadaire métallique, A platane taillé en têtard, R rocher.
// Clôtures (le long du trottoir) : H haie, M muret de pierre, B muret de brique, W muret blanc, C barrière blanche à barreaux, G grillage vert, V panneaux verts, D panneaux sombres, F piquets de bois et fils, R lisses de bois, Q glissière métallique ; 5e valeur : recul derrière le trottoir.
export type Cloture = [cote: number, type: 'H' | 'M' | 'B' | 'W' | 'C' | 'G' | 'V' | 'D' | 'F' | 'R' | 'Q' | 'X' | 'P' | 'J', de: number, a: number, ecart?: number]
export type Fiche = { /** grandes bandes d'herbe qui continuent au-delà d'une autre route (sinon elles s'arrêtent à la première, et laissent un trou de terrain nu à un carrefour) */ champs?: true; sansPassages?: true; /** panneaux de direction : abscisse, côté, textes de haut en bas (relevés tels quels) */ panneaux?: Array<[s: number, cote: number, textes: string[]]>; /** entrées : milieu (s), côté, largeur — bordure abaissée */ garages?: Array<[s: number, cote: number, large: number]>; /** accotements et talus en herbe : côté, de, à, largeur au-delà du trottoir */ herbe?: Array<[cote: number, de: number, a: number, large: number, ecart?: number, matiere?: 'allee' | 'terre_battue' | 'asphalte', teinte?: number]>; /** passage sous un pont : milieu (s), longueur sous le tablier, hauteur libre */ passage?: { s: number; long: number; haut: number }; /** zone hachurée peinte : bandes obliques [s, distance à l'axe] du début puis de la fin, largeur */ hachures?: Array<[s0: number, o0: number, s1: number, o1: number, largeur: number, matiere?: 'peinture' | 'asphalte']>; clotures?: Cloture[]; velos?: Array<[s: number, cote: number]>; largeur?: number; caniveau?: 'paves' | 'beton'; rives?: true; /** chaussée abîmée : de, à, nids-de-poule et flaques pour 10 m */ usure?: Array<[de: number, a: number, trous: number, flaques: number]>; arbres?: Array<[cote: number, de: number, a: number, pas: number, ecart: number, taille: number, forme?: number]>; stationnement?: Array<[cote: number, de: number, a: number]>; /** `dist` : distance à l'axe de la route et `taille` : grosseur, seulement pour R (rocher simple), K (rocher irrégulier), I (poteau d'incendie) et Q (arceau) */ objets: Array<[type: 'R' | 'A' | 'P' | 'PL' | 'M' | 'B' | 'G' | 'S' | 'T' | 'L' | 'N' | 'U' | 'Y' | 'I' | 'Q' | 'K', s: number, cote: number, dist?: number, taille?: number]> }
export type Releve = { fiche?: Fiche; chaussee?: Chaussee; enrobeM?: number; sol?: 'paves' | 'enrobe' | 'brique'; axe?: false; trottoir?: 'paves' | 'brique' | 'enrobe' | 'aucun'; rive?: 'blanche' | 'jaune' | 'mixte'; gauche?: Cote; droite?: Cote; piste?: Piste }
export const RELEVES: Record<string, Record<number, Releve>> = {
  '1202_14140': {
    132: { chaussee: { matiere: 'rouge' } }, // pont de l'Entente Cordiale, côté nord : bande piétons-cycles rouge (SV juin 2025)
  },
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

// Résolution par côté (side = -1 gauche, +1 droite). Les relevés anciens (trottoir = un matériau pour les deux côtés) restent valables ; gauche/droite les précisent côté par côté.
export const matiereChaussee = (m: NonNullable<Chaussee['matiere']>) => ({ terre: 'terre_battue', gravier: 'allee', enrobe: 'asphalte', paves: 'pave_gres', rouge: 'enrobe_rouge' } as const)[m]
export const matiereBord = (b: Chaussee['bord']) => (b === 'terre' ? 'terre_battue' as const : b === 'herbe' ? 'herbe' as const : undefined)
export const coteDe = (r: Releve | undefined, side: number): Cote => (side < 0 ? r?.gauche : r?.droite) ?? {}
export const sansTrottoir = (r: Releve | undefined, side: number) => Boolean(coteDe(r, side).aucun) || (r?.trottoir === 'aucun' && !coteDe(r, side).materiau && !coteDe(r, side).largeur)
export const pisteDe = (r: Releve | undefined, side: number): Piste | undefined => (r?.piste && (r.piste.cote === 'gauche' ? -1 : 1) === side ? r.piste : undefined)
// la piste est-elle relevée à la distance v (mètres depuis le début du tronçon) ?
export const dansPortee = (p: { jusqua?: number; depuis?: number }, v: number) => (!p.jusqua || v <= p.jusqua) && (!p.depuis || v >= p.depuis)
export const largeurPiste = (p: Piste) => p.largeur ?? (p.type === 'bande' ? 1.5 : 1.8)
export const matierePiste = (p: Piste) => (p.couleur && p.couleur !== 'naturel' ? ({ rouge: 'velo_rouge', vert: 'velo_vert', bleu: 'velo_bleu' } as const)[p.couleur] : p.materiau === 'beton' ? 'piste_beton' : 'piste_enrobe')
// Largeur de trottoir finalement dessinée d'un côté, d'après la largeur libre `natural` : 0 si « aucun », plafonnée par `largeur` (+ la piste séparée, qui s'y ajoute).
export function largeurCote(r: Releve | undefined, side: number, natural: number) {
  if (!natural || sansTrottoir(r, side)) return 0
  const c = coteDe(r, side), p = pisteDe(r, side), lane = p?.type === 'separee' ? largeurPiste(p) : 0
  return c.largeur ? Math.min(natural, c.largeur + lane) : natural
}

// Sols : segments [ax, az, bx, bz, rayon, trottoirs] où le sol (texture sol4/mat4, classes estimées) est rendu en pavés ; trottoirs = 1 : trottoirs et dalles aussi.
// Relevé Street View (avril 2023 / juin 2025) : placette Guyale et parking des Échevins en pavés (la donnée disait « minéral indéterminé » = aplat gris) ; rue Henry pavés des deux côtés ; rue du Château, rue de Campaigno et rue de la Balance en pavés de mur à mur (SV juin 2025, avr. 2023, juil. 2015), peu ou pas de trottoir.
export const ZONES_PAVES: Record<string, number[][]> = ROUTES_OFF ? {} : {
  '1203_14141': [[606, 136, 606, 136, 14, 0], [718, 232, 718, 232, 22, 0], [688.7, 101.3, 712.5, 141.7, 4, 1], [658, 202.3, 667.9, 191.9, 3.5, 1], [667.9, 191.9, 684, 176.6, 3.5, 1], [684, 176.6, 700.2, 156.5, 3.5, 1]],
  '1204_14141': [[805.4, -29.5, 826, -5.4, 3.5, 1], [826, -5.4, 849.1, 21.6, 3.5, 1], [849.1, 21.6, 856.7, 29.3, 3.5, 1], [764.9, 9.6, 771.9, 18.1, 3, 1], [771.9, 18.1, 779.5, 28, 3, 1], [779.5, 28, 787.1, 37.5, 3, 1], [787.1, 37.5, 815.9, 74.1, 3, 1]],
}

// Lot 6 (agent 22) : lignes de bordure relevées sur Street View ouvert (10/12/2026). Index de tronçons trouvés par zr\gen22.mjs (rue OSM nommée, ≥ 70 % des points à moins de 4 m).
// blanche = ligne de rive continue côté campagne (D341 route de Desvres mai 2025, chemin de Pelinghen mai 2025, chemin de Gravois oct. 2024, route de Rupembert juin 2025) ; jaune = ligne continue de bordure au pied du trottoir (rue Calmette juin 2019, rue Georges Romain août 2017). Le second côté est ESTIMÉ.
const RIVES: Array<[Releve['rive'], Record<string, number[]>]> = [
  ['blanche', { '1198_14133': [4, 5, 9, 10, 11, 15, 17, 20, 22, 23], '1199_14132': [0] }],
  ['blanche', { '1208_14140': [1, 26, 27, 28, 29, 33, 34, 43, 44, 45, 46, 47], '1210_14139': [29, 32, 33, 47], '1211_14139': [9, 10, 11, 12, 13, 16], '1212_14138': [5, 8, 9, 10, 11, 13, 14, 15, 21, 24, 25, 32, 33, 36, 38] }],
  ['blanche', { '1208_14140': [30, 31, 41], '1208_14141': [14], '1209_14141': [17, 21, 22, 23], '1209_14142': [11, 15] }],
  ['blanche', { '1207_14148': [0], '1207_14149': [5, 10, 11, 13], '1208_14145': [1, 2, 3], '1208_14146': [0, 2], '1208_14147': [0], '1209_14145': [5, 6, 7], '1210_14145': [1], '1211_14144': [1, 9, 10], '1211_14145': [4], '1212_14143': [1, 6, 9, 24], '1212_14144': [8], '1213_14143': [13, 32, 33, 53] }],
  ['jaune', { '1203_14151': [15, 91, 1], '1203_14152': [10, 40] }],
]
for (const [rive, sectors] of RIVES) for (const [id, list] of Object.entries(sectors)) for (const i of list) { const sector = (RELEVES[id] ??= {}); sector[i] = { ...sector[i], rive } }

// Lot 6 : centre de Boulogne hors Haute-Ville (Street View juin 2025 sauf mention).
Object.assign(RELEVES['1201_14141'] ??= {}, {
  4: { sol: 'brique', trottoir: 'enrobe' }, // quai Gambetta : chaussée/promenade en pavés de brique rouge en chevrons, ponton de bois côté eau (SV août 2016) ; tronçon 4 ESTIMÉ (même rue, non vu)
  14: { sol: 'brique', trottoir: 'enrobe' }, // idem, tronçon vu au 90 quai Gambetta
})
// rue Nationale (Boulogne) : stationnement des deux côtés, aucun axe peint (SV juin 2025, au 123) ; les autres tronçons sont ESTIMÉS sans axe
for (const [id, list] of Object.entries({ '1202_14140': [0, 25, 56, 59], '1203_14140': [9, 15, 19, 28, 40, 49, 50, 53, 55, 59, 60, 62, 68, 70], '1204_14140': [21, 28, 44] })) for (const i of list) { const sector = (RELEVES[id] ??= {}); sector[i] = { ...sector[i], axe: false } }
// Le Portel, quai de la Vierge (front de mer) : trottoir côté immeubles en enrobé/dalles rouge-brun, chaussée enrobé, stationnement en épi côté mer (SV avril 2023, au 41) ; côté exact ESTIMÉ, autres tronçons de la rue non vus
for (const i of [36, 47, 56, 63, 78]) { const sector = (RELEVES['1197_14137'] ??= {}); sector[i] = { ...sector[i], trottoir: 'brique' } }

// Lot 7 (mission 23, 13/12/2026) : Le Portel, Street View juin 2025 (rue d'Outreau au 53 D235, boulevard du Maréchal Lyautey au 55 D236, rue Carnot au 51).
// Un seul point par rue a été vu : les autres tronçons de la même rue (trouvés par zr\gen22.mjs) sont ESTIMÉS.
for (const [list, trottoir] of [[[12, 13, 35, 36], 'brique'], [[5, 6, 66, 67, 88, 95, 99], 'brique'], [[25, 37, 56, 59, 62, 63, 69, 72, 95], 'paves']] as const) for (const i of list) { const sector = (RELEVES['1198_14137'] ??= {}); sector[i] = { ...sector[i], trottoir } }

// Essais : &rtest=[["secteur",index,{...relevé...}],...] (JSON) ajoute des relevés SANS toucher au fichier ; sert aux captures de contrôle, jamais utilisé par les rues documentées.
if (typeof location !== 'undefined' && !ROUTES_OFF) {
  const t = new URLSearchParams(location.search).get('rtest')
  if (t) try { for (const [id, i, r] of JSON.parse(t) as Array<[string, number, Releve]>) (RELEVES[id] ??= {})[i] = { ...RELEVES[id]?.[i], ...r } } catch { /* paramètre mal formé : ignoré */ }
}

// Mission 24 : premier relevé utilisant les options par côté. Avenue Percier et Fontaine (Boulogne), Street View juin 2025 au 54, vue vers l'est-nord-est :
// trottoir de droite (côté du parking) en pavés gris d'environ 1,4 m contre la bordure ; trottoir de gauche en enrobé gris derrière une haie.
// Tronçon 3 : sens ENE (74°), droite = côté parking. Tronçon 49 : sens opposé (253°), le côté parking est donc la gauche. Autres tronçons de la rue non relevés.
Object.assign(RELEVES['1203_14144'] ??= {}, {
  3: { droite: { materiau: 'paves', largeur: 1.4, force: true }, gauche: { materiau: 'enrobe' } },
  49: { gauche: { materiau: 'paves', largeur: 1.4, force: true }, droite: { materiau: 'enrobe' } },
})

// Mission 24, lot 9 : boulevard Raymond Splingard (D119, Le Portel), SV avril 2023 au carrefour du chemin de Ningles : bande cyclable rouge sur la chaussée, côté gauche en regardant vers le nord-nord-est (~1,8 m, largeur ESTIMÉE).
// Tronçon 18 : sens 19° (même sens que la vue) = gauche ; tronçon 12 : sens 197° (opposé) = droite. Les autres tronçons du boulevard ne sont pas relevés (piste vue sur ~100 m seulement).
Object.assign(RELEVES['1198_14134'] ??= {}, {
  18: { piste: { cote: 'gauche', type: 'bande', largeur: 1.8, couleur: 'rouge' } },
  12: { piste: { cote: 'droite', type: 'bande', largeur: 1.8, couleur: 'rouge' } },
  9: { piste: { cote: 'gauche', type: 'bande', largeur: 1.8, couleur: 'rouge', jusqua: 35 } }, // sens 26° (même sens que la vue) ; photo aérienne et Street View : la bande s'arrête ~35 m après le carrefour
})

// Mission 24, lot 9 : rue Victor Hugo (Boulogne), SV juin 2025 au 84 : trottoir de gauche (côté de la place, vers le nord-ouest) en dalles rouge-brun, ~2,2 m (largeur ESTIMÉE) ; trottoir de droite (commerces) en enrobé gris, inchangé.
// Tronçon 56 : sens 327° (même sens que la vue à 323°) = gauche de la photo. Les autres tronçons de la rue ne sont pas relevés.
Object.assign(RELEVES['1202_14141'] ??= {}, {
  56: { gauche: { materiau: 'brique', largeur: 2.2, force: true } },
})

// Mission 25, lot 9 (Street View, vues citées avec leur cap ; autres tronçons de chaque rue NON relevés).
// Route de Calais (Saint-Martin, D96) vue au carrefour de la station-service, cap 222° (SO), juin 2025 : piste cyclable séparée rouge-brun avec bordure côté droit de la vue, ~2,2 m (largeur ESTIMÉE). Tronçon 25 : sens 43° (opposé à la vue), donc côté gauche ; seule la partie vue (de 54 m à la fin, ~70 m) est posée.
Object.assign(RELEVES['1205_14144'] ??= {}, { 25: { piste: { cote: 'gauche', type: 'separee', couleur: 'rouge', largeur: 2.2, depuis: 54, force: true } } })
// Rue du Chemin Vert (Boulogne), au 73, cap 237°, juin 2025 : trottoir droit en dalles rose-brun d'environ 1,8 m (largeur ESTIMÉE) contre la bordure, murets de clôture derrière. Tronçon 27 : même sens que la vue.
Object.assign(RELEVES['1202_14143'] ??= {}, { 27: { droite: { materiau: 'brique', largeur: 1.8 } } })
// Chemin d'Ecault (Le Portel), cap 211°, avril 2023 : chemin en enrobé gris abîmé (la donnée IGN dit « route empierrée », rendue en pierraille/pavés) ; tronçons 0 et 1 seulement (dans les 45 m du point vu).
Object.assign(RELEVES['1200_14132'] ??= {}, { 0: { sol: 'enrobe' }, 1: { sol: 'enrobe' } })

// Mission 25 : boulevard Gambetta (D940, Boulogne), SV juin 2025 au 48 D940, cap 334° (NNO). Le point vu est à ~126 m du rond-point tracé à la main (gambetta.ts) : cette partie relève du moteur de rues, pas du tracé manuel.
// Piste cyclable en enrobé rouge-brun d'environ 2,4 m (ESTIMÉE) entre la chaussée et la glissière de la chaussée opposée, à gauche en regardant au NNO. Tronçon 97 : sens 155° (opposé à la vue) donc côté droit ; seule la partie vue est posée (de 15 à 150 m du début du tronçon).
Object.assign(RELEVES['1202_14141'] ??= {}, { 97: { piste: { cote: 'droite', type: 'separee', couleur: 'rouge', largeur: 2.4, force: true, depuis: 15, jusqua: 150 } } })

// Mission 25, lot 10 : rue Jean-François Pilâtre de Rozier (Wimille), SV mai 2023 au 5, cap 137° (SE) : trottoir de gauche en pavés autobloquants gris foncé d'environ 2,8 m (largeur ESTIMÉE) contre la bordure, côté habitations ; trottoir de droite non visible, inchangé.
// Tronçon 62 : sens 137° (même sens que la vue) = gauche ; tronçon 13 : sens 316° (opposé) = droite. Les autres tronçons de la rue ne sont pas relevés. Pavés rendus avec la matière « pave_gres » (gris-ocre, approchante).
Object.assign(RELEVES['1205_14149'] ??= {}, {
  62: { gauche: { materiau: 'paves', largeur: 2.8 } },
  13: { droite: { materiau: 'paves', largeur: 2.8 } },
})

// Mission 26 : largeur VISUELLE de chaussée relevée sur Street View (la collision garde Road.w). Seuls les tronçons au point de la photo sont relevés ; les autres tronçons de ces rues ne le sont PAS. Largeurs estimées à vue (± 0,5 m).
// Rue Danton (SV avril 2023, au 120) : enrobé d'environ 3 m entre haies et talus.
// Rue du Denacre (SV juin 2025) : route d'environ 3 m entre haies.
// Route de Pissevert (SV mai 2025) : chemin d'environ 3 m, revêtement clair, entre champs.
// Rue d'Houlouve (SV juin 2025, au 90) : route d'environ 3 m entre champ et herbe.
// Rue de la Capelle (SV octobre 2024, au 17) : voie étroite, environ 3 m.
// Rue de la Chapelle (SV mai 2023, au 62) : chemin de terre et gravier d'environ 2,8 m entre herbe et champ.
// Chemin du Nocquet (SV juin 2013, ancienne image) : chemin de terre et sable d'environ 3 m.
// Rue de la Cluse, Saint-Martin (SV juin 2025, au 38) : rue d'environ 3 m entre mur de pierre et clôtures.
// Rue du Bon Secours (SV juin 2025, au 64) : voie d'environ 3,2 m entre haies (bande plantée au milieu non représentée).
for (const [secteur, index, chaussee] of [
  ['1200_14132', 9, { largeur: 3 }],
  ['1206_14143', 3, { largeur: 3 }],
  ['1209_14157', 3, { largeur: 3 }],
  ['1204_14151', 4, { largeur: 3 }],
  ['1213_14142', 14, { largeur: 3 }],
  ['1214_14142', 3, { largeur: 2.8, matiere: 'terre' }],
  ['1197_14133', 3, { largeur: 3, matiere: 'terre' }],
  ['1206_14142', 23, { largeur: 3 }],
  ['1205_14145', 34, { largeur: 3.2 }],
] as [string, number, Chaussee][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], chaussee })
// Mission 26 (suite) : Chemin du Nocquet, tronçon 2 (route empierrée vue au même point, même terre battue) ; avenue Jean-Baptiste Gournay (SV juin 2025, au 26) : passage piéton de 6 bandes au lieu de 3, tronçon 10 seul.
for (const [secteur, index, chaussee] of [
  ['1197_14133', 2, { largeur: 3, matiere: 'terre' }],
  ['1198_14138', 10, { bandes: 6 }],
] as [string, number, Chaussee][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], chaussee })

// Mission 27, lot 11 : chemin d'Honvault (Wimereux), SV juin 2021 (au 10) : enrobé d'environ 3 m entre champ et haie ; tronçon 5 seul (4 m physiques).
;((RELEVES['1203_14146'] ??= {})[5] = { ...RELEVES['1203_14146']?.[5], chaussee: { largeur: 3 } })

// Mission 28 : corrections du lot 11 avec les nouvelles options (largeurs estimées à vue, ± 0,5 m ; un seul tronçon par rue, celui du point de la photo).
// Route Nationale, La Capelle (SV mai 2025, au 54 D237) : chaussée d'environ 6 m, 4 m physiques → élargie visuellement.
// Rue du Bon Air (SV juin 2025, D242) : enrobé d'environ 6,5 m avec stationnement ; chaussée relevée de 3 cm au-dessus du sol qui la masquait.
// (Chemin de Grisendal essayé avec une surélévation de 4 cm : aucun changement visible, relevé retiré.)
// Boulevard Montesquieu (SV juin 2025) : chemin rose-brun d'environ 1,8 m contre la bordure, côté droit (tronçon 35, même sens que la vue), séparé de la chaussée.
for (const [secteur, index, rel] of [
  ['1214_14143', 4, { chaussee: { largeur: 6 } }],
  ['1204_14153', 37, { chaussee: { largeur: 6.5, sureleve: 0.03 } }],
  ['1201_14139', 35, { piste: { cote: 'droite', type: 'separee', couleur: 'rouge', largeur: 1.8, force: true } }],
] as [string, number, Releve][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], ...rel })

// Mission 29, lot 12 (largeurs estimées à vue ; un seul tronçon par rue, celui du point de la photo) :
// (Route du Chemin Vert, Wimille : relevé de 3,3 m essayé, aucun changement visible, retiré.) Chemin des Oies, Wimereux (SV mai 2023, au 30) : chemin de terre et gravier d'environ 3 m ;
// Route de Peulinghen, Saint-Martin (SV mai 2025, au 109) : chemin de terre et gravier d'environ 3 m.
for (const [secteur, index, chaussee] of [
  ['1205_14155', 1, { largeur: 3, matiere: 'terre' }],
  ['1210_14141', 1, { largeur: 3, matiere: 'terre' }],
] as [string, number, Chaussee][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], chaussee })

// Mission 30, lot 13 (centres et fronts de mer ; un seul tronçon par rue, celui du point de la photo ; largeurs estimées à vue) :
// Quai Duguay-Trouin, Le Portel (SV avril 2023, au 28) : chaussée en pavés ; avenue John Kennedy, Boulogne (SV juin 2025, au 49) : bande rouge à gauche d'environ 1,5 m ;
// boulevard Alfred Thiriez, Wimereux (SV juin 2019, au 9) : trottoir droit en brique rouge d'environ 1,8 m, tronçon 0 (même sens que la vue) ; (Prince Albert : bande rouge-brun essayée, aucun changement visible, retirée ; D233E1 : trottoir non confirmé, rien posé) ;
// avenue de la Mer, Wimereux (SV juin 2019) : deux trottoirs de brique rouge d'environ 1,4 m.
for (const [secteur, index, rel] of [
  ['1197_14137', 81, { chaussee: { matiere: 'paves' } }],
  ['1203_14138', 9, { piste: { cote: 'gauche', type: 'bande', couleur: 'rouge', largeur: 1.5 } }],
  ['1202_14150', 0, { droite: { materiau: 'brique', largeur: 1.8, force: true } }],
  ['1203_14150', 75, { gauche: { materiau: 'brique', largeur: 1.4, force: true }, droite: { materiau: 'brique', largeur: 1.4, force: true } }],
] as [string, number, Releve][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], ...rel })

// Mission 14 (lot 14, rues commerçantes ; un à deux tronçons par rue, ceux du point de la photo) :
// rue d'Outreau, Boulogne (SV juin 2025, au 17) : enrobé rouge-brun sur la chaussée, tronçons 4 et 18 (même sens que la vue) ;
// rue Notre-Dame, Wimereux (SV juin 2019, au 12) : trottoir de brique rose d'environ 1,5 m à gauche de la photo = côté droit du tronçon 15 (sens opposé) ;
// route de Desvres, Saint-Martin (SV juin 2025, au 30) : trottoir rouge-brun d'environ 1,5 m à droite de la photo = côté gauche du tronçon 18 (sens opposé).
for (const [secteur, index, rel] of [
  ['1201_14138', 4, { chaussee: { matiere: 'rouge' } }],
  ['1201_14138', 18, { chaussee: { matiere: 'rouge' } }],
  ['1203_14150', 15, { droite: { materiau: 'brique', largeur: 1.5, force: true } }],
  ['1206_14141', 18, { gauche: { materiau: 'brique', largeur: 1.5, force: true } }],
] as [string, number, Releve][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], ...rel })

// Mission 31 (lot 15, quartiers résidentiels ; un tronçon par rue, celui du point de la photo) :
// rue Félix Adam, Boulogne (SV avril 2023, au 18) : chaussée en pavés, tronçon 126 ;
// rue Hippolyte Adam, Outreau (SV juin 2025, au 175) : chaussée en enrobé rouge-brun délavé et trottoirs de pavés autobloquants gris des deux côtés, tronçon 39.
for (const [secteur, index, rel] of [
  ['1202_14141', 126, { chaussee: { matiere: 'paves' } }],
  ['1200_14138', 39, { chaussee: { matiere: 'rouge' }, gauche: { materiau: 'paves' }, droite: { materiau: 'paves' } }],
] as [string, number, Releve][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], ...rel })

// Mission 34 : chemin de Cuverville (Wimille), Street View mai 2023 : chemin d'environ 3 m en revêtement clair beige-gris entre champs. Le chemin sortait en aplat bleu-noir parce que le détail de son secteur ne se construisait pas (route débordant sur le secteur voisin, corrigé dans main.ts).
for (const [secteur, index, rel] of [
  ['1211_14147', 2, { chaussee: { matiere: 'gravier' } }],
] as [string, number, Releve][]) ((RELEVES[secteur] ??= {})[index] = { ...RELEVES[secteur]?.[index], ...rel })

// Mission 34 : routes de campagne (Street View 2019 à 2025) : accotement d'herbe contre la chaussée, là où le sol aérien rendait un aplat gris. Un seul tronçon par rue (celui de la photo), le reste de chaque rue n'est pas relevé.
for (const [secteur, index] of [['1205_14147', 0], ['1204_14145', 0], ['1209_14146', 1], ['1210_14153', 3], ['1197_14135', 0], ['1199_14141', 21], ['1209_14143', 0],
  // mission 35 : tronçons voisins où les panoramas montrent un accotement enherbé (pas les tronçons à mur de pierre, haies denses, urbains ou industriels)
  ['1204_14148', 0], ['1204_14147', 0], ['1204_14146', 1], ['1204_14146', 5], ['1204_14144', 4],
  ['1197_14135', 8], ['1196_14135', 9], ['1196_14135', 0],
  ['1199_14141', 14], ['1199_14141', 0], ['1198_14140', 2], ['1198_14140', 5], ['1199_14140', 38], ['1199_14140', 33],
  ['1209_14143', 1], ['1211_14144', 11], ['1210_14144', 0], ['1210_14143', 0],
  ['1211_14147', 2], ['1211_14147', 0], ['1211_14146', 3], ['1211_14146', 1], ['1210_14145', 3], ['1210_14145', 2],
  // lot 18 : photos montrant herbe/haies sans trottoir
  ['1206_14144', 0], ['1207_14144', 6]] as [string, number][]) {
  const sector = (RELEVES[secteur] ??= {}); sector[index] = { ...sector[index], chaussee: { ...sector[index]?.chaussee, bord: 'herbe' } }
}

// Mission 37 : Boulevard d'Arras (D236, Le Portel), SV juin 2025 au carrefour giratoire : trottoir surélevé en dalles rouge-brun (~2 m, estimé) sur le bord extérieur de la chaussée de gauche (tronçon 10, côté « droite » car il va en sens inverse de la vue). Reste du boulevard NON relevé ; le trottoir de la chaussée de droite (tronçon 13) n'est vu que de loin : non posé.
Object.assign(RELEVES['1199_14138'] ??= {}, { 10: { droite: { materiau: 'brique', largeur: 2, force: true } } })

// Mission 37 : boulevard Raymond Splingard (D119, Outreau), SV juin 2025 au 9 D119, cap 253° : le tronçon 72 (3 m, parallèle à la chaussée, côté gauche de la vue, même sens) est la piste cyclable en revêtement rouge-brun bordée d'une ligne blanche, rendue jusque-là en enrobé gris. Seule la partie vue est relevée ; le reste du boulevard n'est pas relevé.
Object.assign(RELEVES['1200_14136'] ??= {}, { 72: { chaussee: { matiere: 'rouge' } } })

// Mission 37 : assombrissement local de la photo aérienne servant de sol. Rue des Dunes (Le Portel), SV juin 2025 au 20 : enrobé gris sombre, alors que la photo aérienne éclairée par le soleil du jeu le rend gris clair uniforme. Seuls les pixels gris peu saturés (enrobé) du disque [x, z, rayon en m, facteur, mode 1 = verdir l'ombre] sont retouchés, bord adouci ; le reste du secteur n'est pas relevé. &routes=non : sans.
export const ASSOMBRIR_SOL: Record<string, { x: number; z: number; size: number; zones: number[][] }> = ROUTES_OFF ? {} : {
  '1199_14140': { x: -1750, z: 250, size: 500, zones: [[-1564.8, 580.2, 70, 0.6]] },
  // rue du Chemin Vert (Saint-Léonard), SV juin 2025 : chemin creux entre talus d'herbe ; la végétation à l'ombre sort bleu-noir sur la photo aérienne (mode 1 : pixels sombres → herbe verte)
  '1205_14136': { x: 1250, z: 2250, size: 500, zones: [[1518.8, 2595.9, 45, 1, 1]] },
  // chemin de la Watine (Saint-Martin, SV août 2013) : chemin étroit entre haies, végétation à l'ombre rendue en sol gris sur la photo aérienne (rue de Patin essayée : aucun changement visible, non posée)
  '1211_14143': { x: 4250, z: -1250, size: 500, zones: [[4492.1, -1124.3, 40, 1, 1]] },
}

// Mission 37 : route de Calais (D233E3, Wimille), SV juin 2025, cap 37° : tas de gravillons gris d'environ 3 m (largeur ESTIMÉE) le long du bord droit de la chaussée. Seul le tronçon 7 est relevé (double chaussée, sens opposé à la vue, donc côté « gauche » ; ~85 m dont ~25 m devant le point vu). Le tronçon 29 (suite vers le nord-est) n'a pas pu être contrôlé à l'écran : non relevé.
Object.assign(RELEVES['1207_14150'] ??= {}, { 7: { chaussee: { bord: 'gravillon', bordCote: 'gauche', bordLargeur: 3 } } })

// fiches rue par rue : en dernier, les relevés ci-dessus remplacent des entrées entières
for (const rue of [SAINT_MICHEL, GRAVOIS, SPLINGARD, ECAULT, MASSENET, CAP, LIBERTE, CIMETIERE, NINGLES]) for (const [id, troncons] of Object.entries(rue)) for (const [i, r] of Object.entries(troncons)) (RELEVES[id] ??= {})[Number(i)] = { ...RELEVES[id]?.[Number(i)], ...r }
