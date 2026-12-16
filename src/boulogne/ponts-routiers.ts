// Ponts routiers au-dessus de l'eau : trottoirs, garde-corps, fascia et lampadaires, relevés sur Street View (au niveau du tablier).
// Clé : secteur:indice du tronçon dans <secteur>.json (champ roads). &ponts=non : ancien rendu (dalle nue).
export type Pont = {
  trottoir: number            // largeur de chaque trottoir surélevé (m)
  fascia: number              // épaisseur visible du tablier sous la chaussée (m)
  cotes?: Array<-1 | 1>       // côtés habillés (défaut : les deux) ; +1 = à gauche de l'axe, côté de la normale (-dz, dx)
  lampes: number              // espacement des lampadaires de fonte (m), un côté puis l'autre
  garde: { haut: number; lisse: string; grille: string } // garde-corps : hauteur, couleur des lisses, couleur du grillage
}

export const PONTS: Record<string, Pont> = {
  // pont Marguet (Boulogne) : Street View juin 2025, pano 50,7230962 ; 1,6006616, 4 directions. Deux voies à axe pointillé,
  // trottoir surélevé de chaque côté, garde-corps noir à grillage, lampadaires de fonte noirs. Largeurs et espacements estimés sur les photos.
  '1202_14140:22': { trottoir: 1.5, fascia: 0.6, lampes: 22, garde: { haut: 1.1, lisse: '#23272b', grille: '#30353a' } },
  // pont de l'Entente Cordiale (Boulogne) : Street View juin 2025, pano 50,721329 ; 1,601768. Côté nord : bande rouge piétons-cycles bordée d'un garde-corps argenté à lisses horizontales ; lampadaires noirs à bannière (non reproduite). La donnée n'a qu'un sentier de 4 m.
  '1202_14140:132': { trottoir: 0, fascia: 0.6, lampes: 25, cotes: [1], garde: { haut: 1.1, lisse: '#8e969b', grille: '#aab1b5' } },
}

export const PONTS_OFF = typeof location !== 'undefined' && location.search.includes('ponts=non')
