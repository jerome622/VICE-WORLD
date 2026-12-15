// Espaces verts de Boulogne relevés sur la vue satellite Google Maps (Airbus/Maxar 2026), lus à la main : arbres un par un, bois = contour seulement.
// Pixels -> mètres : outil F:\VICE-WORLD-tests\sat2jeu.py (0,1911 m par pixel et par mètre d'altitude, Lambert 93). Précision ~2-3 m. Images non copiées (référence).
// Dans un bois, la position de chaque arbre n'est PAS relevée (canopée continue) : grille régulière de 6 m, décalée de façon fixe.
export const ARBRES_PARCS: Array<[number, number]> = [
  // Square Mariette-Pacha
  [564.9, -82.5],
  [559.9, -73.5],
  [553.3, -65.0],
  [543.7, -60.0],
  [541.9, -53.7],
  [534.9, -45.5],
  [528.6, -35.3],
  [601.0, -77.1],
  [614.7, -69.9],
  [592.9, -59.1],
  [577.0, -34.4],
  [557.7, -20.1],
  [553.3, -11.6],
  // Jardin des Tintelleries
  [432.3, -213.8],
  [416.3, -190.0],
  [421.8, -173.7],
  [426.1, -176.5],
  [413.2, -169.4],
  [409.0, -166.5],
  // Square Bucciali (vallon Notre-Dame)
]
export const BOIS_PARCS: Array<{ nom: string; ring: Array<[number, number]>; vides: Array<Array<[number, number]>> }> = [
  { nom: "Square Bucciali (vallon Notre-Dame)", ring: [[729.7, -327.5], [752.2, -334.0], [776.3, -330.1], [783.0, -317.9], [796.8, -316.0], [810.7, -322.6], [820.9, -310.4], [815.3, -284.6], [802.9, -269.4], [751.1, -270.3], [723.8, -289.7], [720.8, -313.8]], vides: [] },
  { nom: "Square Bucciali (vallon Notre-Dame)", ring: [[795.1, -412.4], [829.6, -415.3], [863.9, -400.9], [859.8, -364.8], [838.9, -353.1], [825.3, -365.4], [804.6, -365.8], [791.1, -386.7]], vides: [] },
  { nom: "Square Bucciali (vallon Notre-Dame)", ring: [[745.6, -347.9], [759.4, -349.3], [776.6, -342.1], [783.4, -336.9], [776.3, -326.7], [757.4, -330.4], [747.1, -337.5]], vides: [[[784.4, -344.6], [799.0, -341.8], [800.4, -321.1], [786.5, -319.6]]] },
]
export const HAIES_PARCS: Array<[number, number, number, number]> = [
  [534.7, -38.6, 547.9, -49.6], // Square Mariette-Pacha
]
