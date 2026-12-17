// Ponts routiers au-dessus de l'eau : trottoirs, garde-corps, fascia et lampadaires, relevés sur Street View (au niveau du tablier).
// Clé : secteur:indice du tronçon dans <secteur>.json (champ roads). &ponts=non : ancien rendu (dalle nue).
export type Pont = {
  sousFace?: true // dalle vue d'en dessous (rue qui passe sous le pont) : faces inclinées en béton
  trottoir: number            // largeur de chaque trottoir surélevé (m)
  fascia: number              // épaisseur visible du tablier sous la chaussée (m)
  cotes?: Array<-1 | 1>       // côtés habillés (défaut : les deux) ; +1 = à gauche de l'axe, côté de la normale (-dz, dx)
  bande?: { largeur: number; couleur: string } // bande de rive peinte (piste cyclable rouge) le long de chaque côté habillé
  largeur?: number            // largeur réelle du tablier (m) quand la donnée est trop étroite : chaussée, marquages et collisions en tiennent compte
  couleurTrottoir?: string
  lampes: number              // espacement des lampadaires de fonte (m), un côté puis l'autre
  garde: { haut: number; lisse: string; grille: string; glissiere?: boolean; mur?: boolean } // garde-corps : hauteur, couleur des lisses, couleur du grillage
}

export const PONTS: Record<string, Pont> = {
  // pont Marguet (Boulogne) : Street View juin 2025, pano 50,7230962 ; 1,6006616, 4 directions. Deux voies à axe pointillé,
  // trottoir surélevé de chaque côté, garde-corps noir à grillage, lampadaires de fonte noirs. Largeurs et espacements estimés sur les photos.
  '1202_14140:22': { trottoir: 1.5, fascia: 0.6, lampes: 22, garde: { haut: 1.1, lisse: '#23272b', grille: '#30353a' } },
  // pont de l'Entente Cordiale (Boulogne) : Street View juin 2025, pano 50,721329 ; 1,601768. Côté nord : bande rouge piétons-cycles bordée d'un garde-corps argenté à lisses horizontales ; lampadaires noirs à bannière (non reproduite). La donnée n'a qu'un sentier de 4 m.
  '1202_14140:132': { trottoir: 0, fascia: 0.6, lampes: 25, cotes: [1], garde: { haut: 1.1, lisse: '#8e969b', grille: '#aab1b5' } },
  // viaduc Jean Jaurès (Boulogne) : Street View juin 2025, pano 50,7178489 ; 1,5964607 = jeu (-545,2 ; 853,7), 4 directions. Garde-corps galvanisé à barreaux des deux côtés,
  // bande de rive rouge de ~2 m (piste cyclable) de chaque côté, grands lampadaires. Largeurs et espacements estimés sur les photos.
  '1201_14139:17': { trottoir: 0, fascia: 0.9, lampes: 30, bande: { largeur: 2, couleur: '#8f4944' }, garde: { haut: 1.2, lisse: '#aeb2b4', grille: '#9ea3a6' } },
  '1201_14139:7': { trottoir: 0, fascia: 0.9, lampes: 30, bande: { largeur: 2, couleur: '#8f4944' }, garde: { haut: 1.2, lisse: '#aeb2b4', grille: '#9ea3a6' } },
  // viaduc Jean-Jacques Rousseau (Boulogne, au-dessus de la Liane) : Street View juin 2025, pano 50,7141406 ; 1,6060239 = jeu (124 ; 1278,9). Largeur ~14 m mesurée sur le satellite 20z
  // (échelle 10 m = 135 px) contre 6 m dans la donnée. Balustrade de béton beige à barreaux des deux côtés, trottoir surélevé, grands lampadaires sombres.
  '1202_14138:10': { largeur: 14, trottoir: 1.8, couleurTrottoir: '#a8a49a', fascia: 0.9, lampes: 28, garde: { haut: 1.05, lisse: '#cfc7b3', grille: '#c6bda8' } },
  '1202_14138:18': { largeur: 14, trottoir: 1.8, couleurTrottoir: '#a8a49a', fascia: 0.9, lampes: 28, garde: { haut: 1.05, lisse: '#cfc7b3', grille: '#c6bda8' } },
  '1202_14138:9': { largeur: 14, trottoir: 1.8, couleurTrottoir: '#a8a49a', fascia: 0.9, lampes: 28, garde: { haut: 1.05, lisse: '#cfc7b3', grille: '#c6bda8' } },
  // pont de la N1 sur la Liane (Outreau) : Street View juin 2025, pano 50,7024212 ; 1,6101977. Deux chaussées séparées de 7 m, balustrade crème à barreaux des deux côtés de chacune,
  // trottoir de pavés rouges, lampadaires verts. Largeurs estimées sur les photos.
  '1203_14136:21': { trottoir: 1.3, couleurTrottoir: '#7a4a3e', fascia: 0.9, lampes: 30, garde: { haut: 1.05, lisse: '#d8d0b8', grille: '#cfc6ae' } },
  '1203_14136:31': { trottoir: 1.3, couleurTrottoir: '#7a4a3e', fascia: 0.9, lampes: 30, garde: { haut: 1.05, lisse: '#d8d0b8', grille: '#cfc6ae' } },
  // boulevard de la Liberté sur la rue Saint-Michel (Outreau), D236E2 : Street View juin 2025, pano 50,699787 ; 1,579715. Chaussée ~7 m, trottoirs gris ~1,5 m avec bordure, garde-corps à barreaux fins vert-olive, glissière galvanisée côté est.
  '1198_14135:22': { sousFace: true, trottoir: 1.5, largeur: 7, fascia: 0.9, lampes: 30, garde: { haut: 1.1, lisse: '#8d8a6a', grille: '#8d8a6a' } },
  // boulevard Jean Jaurès (D236) au-dessus de la rue Maryse Bastié, Boulogne : Street View juin 2025, pano 50,71698 ; 1,592926. Bandes de rive rouges (piste cyclable), balustrade métallique à barreaux gris clair sur muret de béton.
  '1200_14139:70': { trottoir: 0, fascia: 0.9, lampes: 30, bande: { largeur: 2.2, couleur: '#8f4944' }, garde: { haut: 1.1, lisse: '#c4c7c0', grille: '#b9bdb6' } },
  // rue du Petit Port (Le Portel), rampe en béton : Street View juin 2025, pano 50,7159067 ; 1,5756359. Glissières métalliques galvanisées de chaque côté, accotement de béton clair.
  '1198_14139:3': { trottoir: 0, fascia: 0.8, lampes: 60, garde: { haut: 0.8, lisse: '#9aa3a8', grille: '#9aa3a8', glissiere: true } },
  '1198_14139:5': { trottoir: 0, fascia: 0.8, lampes: 60, garde: { haut: 0.8, lisse: '#9aa3a8', grille: '#9aa3a8', glissiere: true } },
  // même rampe, parties sur remblai (niveau 0 dans la donnée) : glissières seules
  '1198_14139:1': { trottoir: 0, fascia: 0, lampes: 60, garde: { haut: 0.8, lisse: '#9aa3a8', grille: '#9aa3a8', glissiere: true } },
  '1198_14139:4': { trottoir: 0, fascia: 0, lampes: 60, garde: { haut: 0.8, lisse: '#9aa3a8', grille: '#9aa3a8', glissiere: true } },
  // N416 (Saint-Léonard) : Street View juin 2025, pano 50,6989571 ; 1,6133601. Muret de béton bas (~0,8 m) de chaque côté de la bretelle ; écran anti-bruit à l'est NON reproduit.
  '1203_14135:11': { trottoir: 0, fascia: 0.6, lampes: 80, garde: { haut: 0.8, lisse: '#8f8d86', grille: '#8f8d86', mur: true } },
  '1203_14135:30': { trottoir: 0, fascia: 0.6, lampes: 80, garde: { haut: 0.8, lisse: '#8f8d86', grille: '#8f8d86', mur: true } },
}

export const PONTS_OFF = typeof location !== 'undefined' && location.search.includes('ponts=non')
