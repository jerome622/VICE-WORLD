// Façades relevées sur photos libres (docs/chantier-remparts/facades/SOURCES.md), une fiche par bâtiment.
// C = CONFIRMÉ (bâtiment identifié sans doute), P = PROBABLE (identification par l'ordre des maisons sur la photo).
// Teintes et dimensions des détails : estimées d'après photo. Emprise et hauteur IGN inchangées.
export type Fiche = {
  photo: string; fiabilite: 'C' | 'P' | 'R'
  vues: Array<[number, number]> // un point de la rue devant chaque façade photographiée
  mur: ['moellon' | 'enduit_vieux' | 'brique', string]
  toit: ['ardoise' | 'tuile', string]
  niveaux: number // étages au-dessus du rez-de-chaussée
  travees?: number // sur la première façade photographiée
  cadre: string // encadrements
  bois?: string // portes
  arc?: boolean
  volets?: string // volets ouverts à l'étage
  voletsBas?: string // volets au rez-de-chaussée
  porte?: number // travée de la porte (rez-de-chaussée)
  porche?: number // travée d'une porte cochère
  gris?: boolean // pierre refroidie : la texture de moellon tire sur l'orangé, les pierres réelles de la rue de Lille sont grises
  rideau?: string // devanture fermée par un rideau métallique (couleur du rideau)
  vitrine?: string // devanture (sans lettres : les enseignes sont à l'agent « commerces »)
  socle?: string // rez-de-chaussée en pierre de taille d'une autre teinte
  bandeaux?: string
  chaines?: string // chaînages d'angle
  rayures?: string // assises claires dans la brique
  gardeCorps?: boolean
  lucarnes?: number
  cheminees?: boolean
  fronton?: boolean // pilastres et fronton
  // devanture avec fond clair, étagères et objets derrière la vitre (au lieu d'une vitre noire) ; objets = intérieur ESTIMÉ
  devanture?: { bois: string; fond: string; objets: string[]; porte?: number }
  portail?: boolean // porche cintré à vantaux gris et portail à fronton (photos 17 et 33)
  niches?: number[] // travées d'étage en niches de pierre aveugles
  hauteur?: number // hauteur de gouttière RECONSTITUÉE depuis le sol (m), quand la hauteur IGN est manifestement inférieure à la photo ; l'emprise ne change pas
  faitage?: number // hauteur du toit mansardé reconstituée (m)
  balcons?: boolean // petits balcons en fer forgé au premier étage seulement (photo de 2023 du bâtiment d'angle en brique)
  auvent?: boolean // auvent métallique au-dessus de la porte (même photo)
  store?: { couleur: string; de: number; a: number; haut?: number; saillie?: number } // store de boutique (m depuis le début de la façade)
  lanternes?: Array<[number, number]> // lanternes à console [u, hauteur au-dessus du sol]
  lucarnesCotes?: boolean // lucarnes aussi sur les façades de côté vues de la rue
}

const RESISTANCE: [number, number] = [596, 62], GODEFROY: [number, number] = [678, 100], PARVIS: [number, number] = [762, -12]

export const FICHES: Record<string, Record<number, Fiche>> = {
  '1203_14141': {
    // rue de Lille (Street View juin 2025)
    867: { photo: 'Street View juin 2025 (La Poivrière)', fiabilite: 'P', vues: [[722.7, 63.5]], mur: ['enduit_vieux', '#d6d0c0'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#ece8dc', bois: '#4b4f55', arc: false, devanture: { bois: '#4b5057', fond: '#c9a6a8', objets: ['#d9a0b0', '#e8dcc4'], porte: 1 }, store: { couleur: '#1d2c4d', de: 0.2, a: 5.2, haut: 3.0 }, cheminees: true },
    // côté sud-est de la rue de Lille, en face de La Poivrière (Street View août 2016, panorama La Poivrière, cap 130 et 215)
    279: { photo: 'Street View août 2016 (boutique à devanture gris ardoise, porte vitrée à gauche, baie cintrée à droite)', fiabilite: 'P', vues: [[722.6, 72.1]], mur: ['enduit_vieux', '#d8d0bc'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 3, cadre: '#e8e2d2', bois: '#454b52', arc: false, porte: 2, devanture: { bois: '#454b52', fond: '#7a6248', objets: ['#e8d8c8', '#d9a0b0', '#e8e08a', '#8aa87a', '#f0eee6'], porte: 2 } },
    280: { photo: 'Street View août 2016 (façade crème, volet roulant, encadrements blancs)', fiabilite: 'P', vues: [[718.3, 77.5]], mur: ['enduit_vieux', '#e0d8c2'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#f3f0e6', bois: '#6a5a4a', arc: false, cheminees: true },
    281: { photo: 'Street View août 2016 (pierre grise, 4 niveaux, encadrements blancs)', fiabilite: 'P', vues: [[713.8, 82.7]], mur: ['moellon', '#9a958a'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#f3f0e6', bois: '#5a4636', arc: false, gris: true, cheminees: true },
    285: { photo: 'Street View août 2016 (restaurant Le Swan : devanture bordeaux, store brun, pierre claire)', fiabilite: 'P', vues: [[727.3, 66.0]], mur: ['enduit_vieux', '#d3cbb6'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#e3ddcd', bois: '#6a1f26', arc: false, porte: 1, devanture: { bois: '#6a1f26', fond: '#8a6a48', objets: [], porte: 1 }, store: { couleur: '#4e3a2c', de: 0.8, a: 5.6, haut: 3.2 }, lanternes: [[0.5, 3.6]], cheminees: true },
    886: { photo: 'Street View août 2016 (restaurant La Poivrière : rez brun foncé, pierre claire, encadrements beige)', fiabilite: 'P', vues: [[718.9, 69.9]], mur: ['enduit_vieux', '#d9d0bb'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#e4d6b4', bois: '#3b2f2a', arc: false, porte: 1, devanture: { bois: '#3b2f2a', fond: '#7a5c40', objets: [], porte: 1 }, store: { couleur: '#6e7a62', de: 2.6, a: 8.6 }, lanternes: [[2.3, 5.2]] },
    909: { photo: 'Street View août 2016 (enduit gris, encadrements de brique rouge, 3 étages)', fiabilite: 'P', vues: [[712.3, 77.8]], mur: ['enduit_vieux', '#b9b4aa'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#8e4a37', bois: '#4a3a30', arc: false, porte: 0 },
    888: { photo: 'Street View avril 2025 (pierre grise, encadrements crème, baies cintrées au rez avec grille en fer, fenêtres à jardinières ; affectation probable)', fiabilite: 'P', vues: [[735.6, 49.4]], mur: ['moellon', '#8f887b'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 2, cadre: '#ece5d2', bois: '#4a4036', arc: true, gris: true, porte: 1 },
    883: { photo: 'Street View avril 2025 (de loin : étage crème à balcon en fer, devanture en bois brun, store noir ; affectation probable)', fiabilite: 'P', vues: [[740.4, 44.5]], mur: ['enduit_vieux', '#e0d8c4'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 4, cadre: '#f2ede0', bois: '#4a3426', arc: false, porte: 2, gardeCorps: true, devanture: { bois: '#5a3d2b', fond: '#4a3a2c', objets: ['#d9c9a0'], porte: 2 }, store: { couleur: '#26282b', de: 0.6, a: 8.6, haut: 3.0 } },
    866: { photo: 'aucune photo exploitable (La Pierre chaude, restaurant) : reconstitué avec devanture sombre de restaurant', fiabilite: 'R', vues: [[726.7, 58.3]], mur: ['enduit_vieux', '#d9d1bd'], toit: ['ardoise', '#858b98'], niveaux: 3, travees: 3, cadre: '#ebe5d3', bois: '#2e2a26', arc: false, porte: 1, devanture: { bois: '#2e2a26', fond: '#7a5c40', objets: [], porte: 1 }, cheminees: true },
    854: { photo: 'Street View avril 2025 (de loin : rez à baie cintrée, étages gris clair, hautes fenêtres ; affectation probable)', fiabilite: 'P', vues: [[744.3, 36.4]], mur: ['enduit_vieux', '#cfcabd'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 2, cadre: '#e6e1d2', bois: '#4a3a2c', arc: true, porte: 1 },
    855: { photo: 'Street View avril 2025 (de loin : devanture sombre grise, store noir incliné ; affectation probable)', fiabilite: 'P', vues: [[747.2, 32.6]], mur: ['enduit_vieux', '#cdc6b6'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 2, cadre: '#e4ded0', bois: '#3c4146', arc: false, porte: 1, devanture: { bois: '#3c4146', fond: '#5a5148', objets: [], porte: 1 }, store: { couleur: '#24262a', de: 0.3, a: 4.6, haut: 3.1 } },
    853: { photo: 'aucune (reconstitué : rez cintré, enduit crème)', fiabilite: 'R', vues: [[749.3, 28.6]], mur: ['enduit_vieux', '#d3c8ae'], toit: ['ardoise', '#7c8290'], niveaux: 2, cadre: '#e4dcc6', bois: '#3f4a44', arc: true, porte: 0, cheminees: true },
    879: { photo: 'aucune (reconstitué)', fiabilite: 'R', vues: [[751.5, 25.4]], mur: ['enduit_vieux', '#d9d2bc'], toit: ['ardoise', '#868c9a'], niveaux: 2, cadre: '#e4dcc6', bois: '#5a3322', arc: true, porte: 0, cheminees: true },
    880: { photo: 'aucune (reconstitué)', fiabilite: 'R', vues: [[754.1, 22.1]], mur: ['moellon', '#9a9588'], toit: ['ardoise', '#7c8290'], niveaux: 3, cadre: '#d6cfba', bois: '#2c3a34', arc: false, porte: 1, gris: true },
    906: { photo: 'aucune (reconstitué)', fiabilite: 'R', vues: [[757.9, 18.6]], mur: ['enduit_vieux', '#b9b19c'], toit: ['ardoise', '#868c9a'], niveaux: 3, cadre: '#cbc4b0', bois: '#4e342a', arc: true, porte: 1 },
    288: { photo: 'Street View avril 2025 (Herboristerie Notre-Dame : devanture et cadre en bois vert, étages crème ; affectation probable)', fiabilite: 'P', vues: [[736.0, 52.2]], mur: ['enduit_vieux', '#d9d3c0'], toit: ['ardoise', '#858b98'], niveaux: 3, travees: 2, cadre: '#f0ebdd', bois: '#6a9a6c', arc: false, porte: 1, devanture: { bois: '#6a9a6c', fond: '#3a3228', objets: ['#8a6a50', '#d9c9a0'], porte: 1 } },
    283: { photo: 'Street View avril 2025 (porte cochère cintrée à vantaux verts, encadrement de pierre claire, lanterne ; affectation probable)', fiabilite: 'P', vues: [[733.1, 56.1]], mur: ['enduit_vieux', '#ddd5c2'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 2, cadre: '#efe9d8', bois: '#4f7a52', arc: true, porche: 0, lanternes: [[4.9, 3.6]] },
    282: { photo: 'Street View avril 2025 (grande devanture en bois beige, crème ; affectation probable)', fiabilite: 'P', vues: [[729.7, 60.6]], mur: ['enduit_vieux', '#d6cdb6'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 2, cadre: '#ece6d4', bois: '#b9a98c', arc: false, porte: 1, devanture: { bois: '#b9a98c', fond: '#e8dcc4', objets: ['#d9a0b0', '#8aa87a'], porte: 1 } },
    289: { photo: 'Street View avril 2025 (haut immeuble gris-beige, porte en bois cintrée, devanture sombre ; affectation probable)', fiabilite: 'P', vues: [[738.5, 48.9]], mur: ['enduit_vieux', '#bfae94'], toit: ['ardoise', '#858b98'], niveaux: 3, travees: 1, cadre: '#e6dfcc', bois: '#7a4a2a', arc: true, porte: 0 },
    277: { photo: 'Street View août 2016 (en partie vu de loin : rez en bois sombre vitré, étages clairs, AFFECTATION PROBABLE)', fiabilite: 'P', vues: [[710.6, 85.0]], mur: ['enduit_vieux', '#cdc8bb'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#ece8dc', bois: '#3a3a30', arc: false, porte: 0, devanture: { bois: '#3a3a30', fond: '#6b5a44', objets: [], porte: 0 }, cheminees: true, lanternes: [[4.4, 4.6]] },
    272: { photo: 'Street View août 2016 (de loin : boutique à store rouge, AFFECTATION PROBABLE)', fiabilite: 'P', vues: [[705.2, 91.4]], mur: ['enduit_vieux', '#d8d2c2'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#ece8dc', bois: '#5a3322', arc: false, porte: 1, store: { couleur: '#b5483a', de: 0.6, a: 7.8, haut: 3.0 } },
    872: { photo: 'Street View août 2016 (de loin : enduit gris, étages hauts, rez sombre, AFFECTATION PROBABLE)', fiabilite: 'P', vues: [[706.6, 85.8]], mur: ['enduit_vieux', '#9a968c'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#c8c0b0', bois: '#2c2a28', arc: false, porte: 0 },
    871: { photo: 'Street View août 2016 (de loin : restaurant L Époque, pierre sombre, devanture noire, AFFECTATION PROBABLE)', fiabilite: 'P', vues: [[708.8, 79.0]], mur: ['moellon', '#8a857a'], toit: ['ardoise', '#858b98'], niveaux: 1, cadre: '#b8b0a0', bois: '#1f1f22', arc: false, porte: 0, gris: true, devanture: { bois: '#1f1f22', fond: '#2a2622', objets: [], porte: 0 }, lanternes: [[1.2, 3.4]] },
    889: { photo: 'Street View juin 2025 (Froggy Blues)', fiabilite: 'P', vues: [[721.7, 41.5]], mur: ['moellon', '#dcd7c8'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#ece8dc', bois: '#3a3d42', arc: false, porte: 0, gris: true },
    // place de la Résistance, du coin de la rue Saint-Jean vers le palais de justice voisin de la mairie (photos 16, 19, 22)
    460: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'C', vues: [[605.6, 23]], mur: ['enduit_vieux', '#c8cdd0'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 4, cadre: '#e6e4dc', bois: '#3a3d42', arc: false, lucarnes: 2, cheminees: true, bandeaux: '#d9d6cc' },
    461: { photo: '19, 22', fiabilite: 'C', vues: [RESISTANCE], mur: ['enduit_vieux', '#aaa391'], toit: ['tuile', '#d8b4a4'], niveaux: 3, travees: 3, cadre: '#ddd5bd', bois: '#24483a', porte: 1, porche: 2, bandeaux: '#cfc7b0', gardeCorps: true, lucarnes: 1, cheminees: true },
    449: { photo: '19 (Résidences Lafayette, n° 11)', fiabilite: 'C', vues: [RESISTANCE], mur: ['moellon', '#bebbb1'], toit: ['ardoise', '#8f8c9a'], niveaux: 2, travees: 2, cadre: '#d8d1bc', bois: '#5a3322', socle: '#e2dcc8', bandeaux: '#cfc8b2', lucarnes: 1, cheminees: true },
    446: { photo: '19, 22', fiabilite: 'C', vues: [RESISTANCE], mur: ['enduit_vieux', '#a39f92'], toit: ['ardoise', '#8f95a0'], niveaux: 3, travees: 3, cadre: '#b9cbda', bois: '#54382a', porte: 0, gardeCorps: true, cheminees: true },
    430: { photo: '22', fiabilite: 'C', vues: [RESISTANCE], mur: ['enduit_vieux', '#c2ccb6'], toit: ['ardoise', '#8f95a0'], niveaux: 3, travees: 2, cadre: '#dfe2d6', bois: '#3f7078', porte: 0, gardeCorps: true, lucarnes: 1 },
    426: { photo: '22 (Les Annonciades)', fiabilite: 'P', vues: [RESISTANCE], mur: ['enduit_vieux', '#eae4d2'], toit: ['tuile', '#ffffff'], niveaux: 2, travees: 4, cadre: '#d9d3c0', arc: true, vitrine: '#6c6c6a', lucarnes: 2, cheminees: true },
    431: { photo: '22, SOURCES 16', fiabilite: 'P', vues: [RESISTANCE], mur: ['brique', '#ffd9c4'], toit: ['ardoise', '#9097a4'], niveaux: 2, travees: 1, cadre: '#bdbab0', arc: true, chaines: '#bdbab0', bandeaux: '#bdbab0', balcons: true, lucarnes: 1, cheminees: true, faitage: 4.6 },
    432: { photo: '22 ; Wikimedia 2023 (corner brick building)', fiabilite: 'P', vues: [[640, 70], RESISTANCE], mur: ['brique', '#ffd9c4'], toit: ['ardoise', '#9097a4'], niveaux: 2, travees: 5, cadre: '#bdbab0', arc: true, porte: 2, chaines: '#bdbab0', bandeaux: '#bdbab0', balcons: true, auvent: true, lucarnesCotes: true, lucarnes: 5, hauteur: 11.4, faitage: 4.8 },
    // place Godefroy-de-Bouillon (photos 07, 09, 21)
    878: { photo: '21 (pharmacie, n° 13)', fiabilite: 'C', vues: [GODEFROY, [710, 85]], mur: ['enduit_vieux', '#a09b8d'], toit: ['ardoise', '#9a9aa4'], niveaux: 3, travees: 4, cadre: '#ebe4cd', bois: '#6a3a2c', porte: 3, vitrine: '#2f4c39', bandeaux: '#e6dfc9', chaines: '#e6dfc9', gardeCorps: true, lucarnes: 2, cheminees: true, devanture: { bois: '#2f4c39', fond: '#ddd6c2', objets: ['#7fa88a', '#e8e4d8', '#d9a0b0', '#4a7a66'] } },
    873: { photo: '07, 21', fiabilite: 'C', vues: [GODEFROY], mur: ['moellon', '#b2a796'], toit: ['tuile', '#ffffff'], niveaux: 2, travees: 2, cadre: '#d9d0b8', bois: '#4e342a', arc: true, porte: 0, cheminees: true },
    905: { photo: '07', fiabilite: 'P', vues: [GODEFROY], mur: ['moellon', '#a59b8b'], toit: ['ardoise', '#868a98'], niveaux: 2, travees: 2, cadre: '#d9d0b8', bois: '#4e342a', arc: true, porte: 1, lucarnes: 1, cheminees: true },
    79: { photo: '09 (Les Remparts)', fiabilite: 'C', vues: [GODEFROY], mur: ['brique', '#e8b4a0'], toit: ['ardoise', '#80848e'], niveaux: 3, travees: 3, cadre: '#ded6c2', arc: true, vitrine: '#7a4326', rayures: '#d8cfb8', gardeCorps: true, lucarnes: 1, cheminees: true, devanture: { bois: '#7a4326', fond: '#8a6644', objets: [] } },
    77: { photo: '09', fiabilite: 'C', vues: [GODEFROY, [672, 140]], mur: ['enduit_vieux', '#ded8c6'], toit: ['ardoise', '#7d818c'], niveaux: 2, travees: 4, cadre: '#cfc8b4', bois: '#4e342a', arc: true, porte: 1, bandeaux: '#cfc8b4', lucarnes: 1, cheminees: true },
    286: { photo: '09', fiabilite: 'P', vues: [GODEFROY], mur: ['moellon', '#8e8a84'], toit: ['ardoise', '#868a96'], niveaux: 2, cadre: '#d3ccb8', vitrine: '#3a3f33', lucarnes: 1, cheminees: true, devanture: { bois: '#3a3f33', fond: '#85673f', objets: [] } },
    276: { photo: '09', fiabilite: 'P', vues: [GODEFROY], mur: ['enduit_vieux', '#9b978a'], toit: ['ardoise', '#868a96'], niveaux: 2, cadre: '#ddd8c8', arc: true, vitrine: '#2b4a7a' },
    28: { photo: '03, 10 (hôtel Desandrouin)', fiabilite: 'P', vues: [GODEFROY, [654, 140]], mur: ['enduit_vieux', '#cfc6ae'], toit: ['ardoise', '#7a7e88'], niveaux: 2, travees: 5, cadre: '#bfb7a0', bois: '#55605a', voletsBas: '#5c6660', socle: '#a59e8b', bandeaux: '#c9c1aa', fronton: true, cheminees: true },
    // rue de l'Oratoire (photos 17, 33)
    37: { photo: '17', fiabilite: 'P', vues: [[722, 128]], mur: ['moellon', '#a9a7a1'], toit: ['tuile', '#c9a290'], niveaux: 2, travees: 3, cadre: '#d6cfba', gardeCorps: true, voletsBas: '#d9d9d6' },
    35: { photo: '17, 33 (hôtel de Rosny, n° 4)', fiabilite: 'P', vues: [[716, 136]], mur: ['moellon', '#a7a6a2'], toit: ['tuile', '#b8a096'], niveaux: 1, travees: 7, cadre: '#c9c5b6', bois: '#8b9096', arc: true, porte: 2, porche: 4, cheminees: true, portail: true, niches: [3, 4, 5] },
    // parvis Notre-Dame (photo 15)
    881: { photo: '15', fiabilite: 'P', vues: [PARVIS], mur: ['brique', '#e8a89a'], toit: ['ardoise', '#8a93a8'], niveaux: 3, cadre: '#e6dfce', bois: '#33343a', porche: 4, chaines: '#e6dfce', rayures: '#e0d8c4', bandeaux: '#e6dfce', lucarnes: 3 },
    // coin de la place Godefroy et de la rue Guyale : Café de la Mairie et ses voisins (photo 02)
    340: { photo: '02 (Café de la Mairie)', fiabilite: 'C', vues: [[660, 118], [655, 100]], mur: ['enduit_vieux', '#eeede6'], toit: ['ardoise', '#868a94'], niveaux: 2, travees: 3, cadre: '#dcdacf', bois: '#2c3a34', arc: true, vitrine: '#33423a', lucarnes: 1, cheminees: true },
    337: { photo: '02', fiabilite: 'P', vues: [[656, 124]], mur: ['enduit_vieux', '#d9d2c4'], toit: ['ardoise', '#868a94'], niveaux: 2, travees: 2, cadre: '#ebe6da', arc: true, vitrine: '#4a4640', gardeCorps: true, lucarnes: 1, cheminees: true, devanture: { bois: '#4a4640', fond: '#80623f', objets: [] } },
    338: { photo: '02', fiabilite: 'P', vues: [[652, 94]], mur: ['enduit_vieux', '#e0d6bc'], toit: ['ardoise', '#868a94'], niveaux: 3, travees: 2, cadre: '#ece6d4', arc: true, vitrine: '#2e4436', gardeCorps: true },
    // rue Henry, vue vers la mairie (photo 29)
    80: { photo: '29', fiabilite: 'P', vues: [[716, 130]], mur: ['enduit_vieux', '#e0cd98'], toit: ['ardoise', '#70747c'], niveaux: 2, cadre: '#d8c690', bois: '#4a6c8c', porche: 1 },
    84: { photo: '29', fiabilite: 'P', vues: [[708, 117]], mur: ['enduit_vieux', '#bdb4a0'], toit: ['ardoise', '#70747c'], niveaux: 3, cadre: '#d3ccb8', bois: '#3a3430', porte: 1, gardeCorps: true, cheminees: true },
    271: { photo: '29', fiabilite: 'P', vues: [[696, 122]], mur: ['moellon', '#a99f8a'], toit: ['ardoise', '#70747c'], niveaux: 2, cadre: '#e6dab0', voletsBas: '#3a2c24', lucarnes: 2 },
    // rue Saint-Jean, côté impair à côté du palais de justice (photo 30)
    650: { photo: '30 ; photos Wikimedia 2023 et 2025 : grand bâtiment de moellons gris-brun, quatre niveaux, toit mansardé à lucarnes', fiabilite: 'C', vues: [[606, 22]], mur: ['moellon', '#8f8268'], toit: ['ardoise', '#6f7683'], niveaux: 3, cadre: '#cfc6ad', bois: '#4a4038', arc: true, bandeaux: '#a89d84', lucarnes: 6, cheminees: true },
    652: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[610.1, 11.2]], mur: ['moellon', '#cdc4ae'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#ddd5c0', bois: '#efece4', arc: false, lucarnes: 2 },
    655: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[615.3, 0.6]], mur: ['moellon', '#d0c7b0'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#e6dec8', bois: '#d8cfb6', arc: false, porte: 3, lucarnes: 3, cheminees: true },
    453: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[609.1, 13.7]], mur: ['enduit_vieux', '#dfe0dc'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 3, cadre: '#efece4', bois: '#6b4220', arc: false, porte: 0, voletsBas: '#e9e6dd' },
    // rue Saint-Jean, côté est : teintes et volets relevés sur Street View (juin 2025) ; rattachement aux bâtiments PROBABLE (ordre des façades), détails estimés
    459: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[616.9, -1.5]], mur: ['enduit_vieux', '#e9e4d8'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 2, cadre: '#f1ece2', bois: '#b9515e', arc: false, porte: 1, volets: '#c47a86', voletsBas: '#c47a86' },
    454: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[621.9, -8.1]], mur: ['enduit_vieux', '#dcc690'], toit: ['ardoise', '#858b98'], niveaux: 1, cadre: '#f2eee4', bois: '#b5651d', arc: false, porte: 1 },
    452: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[619.6, -5]], mur: ['enduit_vieux', '#dfa83c'], toit: ['ardoise', '#858b98'], niveaux: 1, cadre: '#efe9dc', bois: '#7d7468', arc: false, porte: 0 },
    445: { photo: 'Street View juin 2025 (rue Saint-Jean)', fiabilite: 'P', vues: [[623.3, -14.8]], mur: ['enduit_vieux', '#e2dac8'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 3, cadre: '#efe9dc', bois: '#6f7f8f', arc: false, volets: '#9db0c6', voletsBas: '#9db0c6' },
    439: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[629, -17.4]], mur: ['enduit_vieux', '#e6e3d6'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 3, cadre: '#efece2', bois: '#7f9bd6', arc: true, gardeCorps: true, volets: '#7f9bd6', voletsBas: '#7f9bd6' },
    441: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[634.2, -24.2]], mur: ['moellon', '#cfc7b2'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 3, cadre: '#e6dec8', bois: '#5f6b60', arc: true, volets: '#a9a9b0', voletsBas: '#a9a9b0' },
    456: { photo: 'Street View juin 2025 (rue Saint-Jean)', fiabilite: 'P', vues: [[636.2, -31.8]], mur: ['enduit_vieux', '#e6dfcd'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 2, cadre: '#f0eadf', bois: '#6f90c6', arc: true, volets: '#7f9bd0', voletsBas: '#7f9bd0' },
    463: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[643, -35.8]], mur: ['enduit_vieux', '#e3dfd0'], toit: ['ardoise', '#858b98'], niveaux: 1, cadre: '#efebe0', bois: '#f2f2ee', arc: false, porte: 0 },
    455: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[643, -35.8]], mur: ['enduit_vieux', '#e3dfd0'], toit: ['ardoise', '#858b98'], niveaux: 1, cadre: '#efebe0', bois: '#f2f2ee', arc: false },
    656: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[623.2, -9.8]], mur: ['moellon', '#d0c7b0'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#e6dec8', bois: '#d8cfb6', arc: false, porte: 2 },
    // rue Saint-Jean, côté ouest, en face : enduits gris-brun à encadrements blancs (Street View, 19 rue Saint-Jean)
    657: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[621.7, -7.8]], mur: ['moellon', '#cdc4ae'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#e6dec8', bois: '#d8cfb6', arc: false },
    658: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[626.8, -14.4]], mur: ['moellon', '#cdc4ae'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#e6dec8', bois: '#d8cfb6', arc: false },
    659: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[627.5, -15.4]], mur: ['moellon', '#c9c1ac'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#e6dec8', bois: '#74747a', arc: false, vitrine: '#74747a' },
    660: { photo: 'Street View juin 2025 (rue Saint-Jean)', fiabilite: 'P', vues: [[637.9, -24.1]], mur: ['enduit_vieux', '#a2988a'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#f2f0ea', bois: '#4a3a30', arc: false, gardeCorps: true },
    662: { photo: 'Street View juin 2025, vue face au bâtiment', fiabilite: 'P', vues: [[640.7, -32.8]], mur: ['enduit_vieux', '#bdb4a2'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#f2f0ea', bois: '#f0f0ee', arc: false, porte: 1 },
    // rue du Puits-d'Amour, côté pair en descendant de la place (photo 28)
    62: { photo: '28', fiabilite: 'P', vues: [[648, 140]], mur: ['enduit_vieux', '#d9cfb6'], toit: ['ardoise', '#868c9a'], niveaux: 3, cadre: '#e4ddca', arc: true },
    63: { photo: '28', fiabilite: 'P', vues: [[644, 144]], mur: ['enduit_vieux', '#e8e6de'], toit: ['ardoise', '#868c9a'], niveaux: 3, travees: 2, cadre: '#d9d6cc', bois: '#3f6296', arc: true, porte: 0, voletsBas: '#3f6296' },
    50: { photo: '28', fiabilite: 'P', vues: [[640, 148]], mur: ['moellon', '#a99d84'], toit: ['tuile', '#c9a290'], niveaux: 3, cadre: '#d2c9b2', voletsBas: '#7c2f2c' },
    51: { photo: '28', fiabilite: 'P', vues: [[636, 152]], mur: ['moellon', '#968c78'], toit: ['tuile', '#c9a290'], niveaux: 2, cadre: '#d2c9b2', arc: true },
    65: { photo: '28', fiabilite: 'P', vues: [[630, 158]], mur: ['moellon', '#9a8d74'], toit: ['ardoise', '#868c9a'], niveaux: 2, cadre: '#d2c9b2', arc: true },
  },
  '1204_14141': {
    697: { photo: 'Street View juin 2025 (57 rue de Lille, entrée de la crypte : enduit gris uni à chaînage de pierre claire, portail cintré à vantaux rouges sous encadrement de pierre ; étages non vus)', fiabilite: 'P', vues: [[809.0, -30.5]], mur: ['enduit_vieux', '#b3afa6'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 4, cadre: '#cfc8b4', chaines: '#cfc8b4', bois: '#9a2a24', arc: true, porche: 3, portail: true },
    572: { photo: 'Street View juin 2025 (70 rue de Lille : moellon brun, porte vert sombre à encadrement de pierre claire, fenêtres à volets blancs, soubassement avec soupiraux)', fiabilite: 'P', vues: [[823.5, -40.3]], mur: ['moellon', '#a39478'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 4, cadre: '#e4ddc9', bois: '#1f3a30', arc: false, porte: 0, volets: '#e6e4dd' },
    576: { photo: 'Street View juin 2025 (72 rue de Lille : enduit crème, grandes fenêtres à encadrement mouluré blanc, soubassement avec soupiraux)', fiabilite: 'P', vues: [[830.3, -45.8]], mur: ['enduit_vieux', '#e6e0cf'], toit: ['ardoise', '#858b98'], niveaux: 3, travees: 2, cadre: '#f4f1e8', bois: '#7a7f86', arc: false },
    613: { photo: 'Street View juin 2025 (moellon brun, fenêtres à volets blancs, porte vert sombre ; angle de l impasse, garages au rez : estimé)', fiabilite: 'P', vues: [[837.7, -53.2]], mur: ['moellon', '#9d8a68'], toit: ['ardoise', '#858b98'], niveaux: 3, travees: 3, cadre: '#e4ddc9', bois: '#1f3a30', arc: false, porte: 2, volets: '#e6e4dd' },
    541: { photo: 'Street View juin 2025 (vu de la fontaine vers le sud-ouest : moellon brun, grandes fenêtres à encadrement de pierre claire ; remplace la mention « mur plein »)', fiabilite: 'P', vues: [[800.2, -22.8]], mur: ['moellon', '#9c8a68'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 3, cadre: '#e5dfd0', bois: '#3a3028', arc: false },
    520: { photo: 'Street View juin 2025 (60 rue de Lille : crème, laverie à vitrine jaune à gauche, porte vitrée sous encadrement de pierre cintré à droite, soubassement sombre)', fiabilite: 'P', vues: [[781.9, -5.4]], mur: ['enduit_vieux', '#e8dfc6'], toit: ['ardoise', '#858b98'], niveaux: 1, travees: 5, cadre: '#f3eedd', bois: '#6c7480', arc: true, porte: 4, devanture: { bois: '#2b3036', fond: '#d6b02a', objets: [], porte: 4 } },
    26: { photo: 'Street View avril 2025 (enduit crème, soubassement brun, porte en bois à ferronnerie, panneau d affichage, store noir ; affectation probable)', fiabilite: 'P', vues: [[743.7, 43.5]], mur: ['enduit_vieux', '#e6dfd0'], toit: ['ardoise', '#858b98'], niveaux: 2, travees: 3, cadre: '#f1ede2', bois: '#7a5430', arc: false, porte: 1, store: { couleur: '#222428', de: 2.0, a: 9.6, haut: 3.2 } },
    27: { photo: 'aucune (reconstitué : suite des devantures à store noir vues en 2025)', fiabilite: 'R', vues: [[749.6, 35.5]], mur: ['enduit_vieux', '#d9d2bc'], toit: ['ardoise', '#868c9a'], niveaux: 2, travees: 3, cadre: '#e4dcc6', bois: '#3a3f44', arc: false, porte: 1, devanture: { bois: '#3a3f44', fond: '#5a5148', objets: [], porte: 1 }, store: { couleur: '#222428', de: 0.5, a: 9.0, haut: 3.1 } },
    157: { photo: 'aucune (reconstitué)', fiabilite: 'R', vues: [[756.0, 26.9]], mur: ['enduit_vieux', '#d3c8ae'], toit: ['ardoise', '#7c8290'], niveaux: 3, travees: 4, cadre: '#e4dcc6', bois: '#3f4a44', arc: false, porte: 0, cheminees: true },
    517: { photo: 'Street View juin 2025 (portail cintré, Maison du Croissant probable)', fiabilite: 'P', vues: [[779.2, 9.3]], mur: ['moellon', '#ddd6c4'], toit: ['tuile', '#a8887c'], niveaux: 2, travees: 2, cadre: '#d8cfb4', bois: '#a7aaab', arc: false, porche: 0, portail: true, gris: true },
    575: { photo: 'Street View juin 2025 (66 rue de Lille)', fiabilite: 'P', vues: [[813, -35.3]], mur: ['enduit_vieux', '#cfcdc6'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#f1eee6', bois: '#6b6e72', arc: false, travees: 3, socle: '#b9b7b0' },
    187: { photo: 'Street View juin 2025 (70 rue de Lille)', fiabilite: 'P', vues: [[817.6, -48.9]], mur: ['moellon', '#d8d1bf'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#efe9d6', bois: '#4a2a22', arc: false, porte: 0, gris: true },
    189: { photo: 'Street View juin 2025 (70 rue de Lille)', fiabilite: 'P', vues: [[810.4, -47.4]], mur: ['moellon', '#d8d1bf'], toit: ['ardoise', '#858b98'], niveaux: 2, cadre: '#efe9d6', bois: '#4a2a22', arc: false, porte: 0, gris: true },
    612: { photo: 'Street View juin 2025 (74 rue de Lille)', fiabilite: 'P', vues: [[848.6, -58.4]], mur: ['moellon', '#d6cfba'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#ece7d8', bois: '#4a2e22', arc: false, porte: 0, balcons: false, socle: '#b7b0a2', gris: true },
    610: { photo: 'Street View juin 2025 (78 rue de Lille)', fiabilite: 'P', vues: [[852.8, -57.8]], mur: ['moellon', '#d6cfba'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#d6cfbd', bois: '#4a2e22', arc: false, voletsBas: '#9a7a6a', socle: '#b7b0a2', gris: true },
    611: { photo: 'Street View juin 2025 (78 rue de Lille)', fiabilite: 'P', vues: [[859.4, -56.7]], mur: ['moellon', '#d6cfba'], toit: ['ardoise', '#858b98'], niveaux: 3, cadre: '#d6cfbd', bois: '#4a2e22', arc: false, porte: 0, voletsBas: '#9a6a4a', socle: '#b7b0a2', gris: true },
    // rue de Lille, haut (Street View juin 2025)
    516: { photo: 'Street View juin 2025 (54 rue de Lille)', fiabilite: 'P', vues: [[780.8, 6.4]], mur: ['enduit_vieux', '#e4dfcf'], toit: ['ardoise', '#868c9a'], niveaux: 1, travees: 3, cadre: '#f0ece0', bois: '#9a9ea0', arc: false, porte: 1, socle: '#2b2d30' },
    518: { photo: 'Street View juin 2025 (The Vole Hole)', fiabilite: 'P', vues: [[773.2, 3.1]], mur: ['moellon', '#ddd6c6'], toit: ['ardoise', '#8f95a0'], niveaux: 1, travees: 1, cadre: '#a39b88', bois: '#1d1f21', arc: false, rideau: '#1d1f21', gris: true },
    // rue de la Balance (photo 26)
    548: { photo: '26 (n° 17)', fiabilite: 'C', vues: [[800, 60]], mur: ['moellon', '#bdae8a'], toit: ['ardoise', '#70747c'], niveaux: 2, travees: 3, cadre: '#e0d6ba', bois: '#3a2a24', porte: 0, gardeCorps: true, voletsBas: '#4a2e26' },
    551: { photo: '26', fiabilite: 'P', vues: [[804, 66]], mur: ['moellon', '#a89a7e'], toit: ['tuile', '#a8887c'], niveaux: 1, cadre: '#d6ccb2', arc: true, voletsBas: '#2f4436' },
    552: { photo: '26', fiabilite: 'P', vues: [[796, 55]], mur: ['moellon', '#a89a7e'], toit: ['tuile', '#a8887c'], niveaux: 1, cadre: '#d6ccb2', arc: true, porte: 0 },
    162: { photo: '26', fiabilite: 'C', vues: [[808, 48]], mur: ['enduit_vieux', '#8b8274'], toit: ['ardoise', '#70747c'], niveaux: 1, cadre: '#776f62', bois: '#33302c', porte: 4, bandeaux: '#7c7467' },
    29: { photo: '15', fiabilite: 'P', vues: [PARVIS], mur: ['moellon', '#a19e99'], toit: ['tuile', '#d9b0a0'], niveaux: 1, travees: 5, cadre: '#d9d2bd', bois: '#4a3a34', arc: true, porte: 0, voletsBas: '#6f84a0', lucarnes: 2, cheminees: true },
    // rue de Bernet (photo 20)
    562: { photo: '20 (n° 3)', fiabilite: 'C', vues: [[884, 22]], mur: ['moellon', '#a59d8f'], toit: ['ardoise', '#8c93a2'], niveaux: 1, travees: 5, cadre: '#d3c9ae', bois: '#1f332a', arc: true, volets: '#eceae3', voletsBas: '#eceae3', porche: 2, lucarnes: 2, cheminees: true },
    565: { photo: '20', fiabilite: 'P', vues: [[868, 30]], mur: ['moellon', '#a69d8d'], toit: ['ardoise', '#8c93a2'], niveaux: 1, travees: 3, cadre: '#d3c9ae', bois: '#1f2624', arc: true, porte: 0, cheminees: true },
    561: { photo: '20', fiabilite: 'P', vues: [[895, 12]], mur: ['enduit_vieux', '#989080'], toit: ['tuile', '#a8887c'], niveaux: 1, cadre: '#c8c0aa', cheminees: true },
    // angle rue de l'Oratoire / rue du Château (photo 32)
    553: { photo: '32 (hôtel Eugène de Rosny)', fiabilite: 'C', vues: [[864, 18], [860, 52]], mur: ['enduit_vieux', '#969082'], toit: ['ardoise', '#70747c'], niveaux: 1, travees: 7, cadre: '#aca38c', bois: '#4a4a48', voletsBas: '#e3e1da', bandeaux: '#b4aa90', chaines: '#c0ab82', gardeCorps: true, cheminees: true },
  },
}
