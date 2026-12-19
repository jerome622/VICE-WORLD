// Réglages du joueur (clavier, souris, qualité), gardés dans le navigateur
export type ActionId = 'avancer' | 'reculer' | 'gauche' | 'droite' | 'sauter' | 'courir' | 'voiture'
// defaut = code physique lu par le jeu (KeyW = la touche Z d'un clavier AZERTY) ; canon = toutes les touches que le jeu associe déjà à l'action
export const ACTIONS: ReadonlyArray<{ id: ActionId; nom: string; defaut: string; canon: readonly string[] }> = [
  { id: 'avancer', nom: 'Avancer', defaut: 'KeyW', canon: ['KeyW', 'KeyZ', 'ArrowUp'] },
  { id: 'reculer', nom: 'Reculer', defaut: 'KeyS', canon: ['KeyS', 'ArrowDown'] },
  { id: 'gauche', nom: 'Aller à gauche', defaut: 'KeyA', canon: ['KeyA', 'KeyQ', 'ArrowLeft'] },
  { id: 'droite', nom: 'Aller à droite', defaut: 'KeyD', canon: ['KeyD', 'ArrowRight'] },
  { id: 'sauter', nom: 'Sauter', defaut: 'Space', canon: ['Space'] },
  { id: 'courir', nom: 'Courir', defaut: 'ShiftLeft', canon: ['ShiftLeft', 'ShiftRight'] },
  { id: 'voiture', nom: 'Monter ou descendre de voiture', defaut: 'KeyE', canon: ['KeyE'] },
]
export const QUALITES: ReadonlyArray<{ cle: string; nom: string; aide: string }> = [ // mêmes clés que QUALITIES (boulogne/graphismes.ts)
  { cle: 'faible', nom: 'Faible', aide: 'Pour un PC modeste : pas d’ombres, image un peu moins nette.' },
  { cle: 'moyen', nom: 'Moyen', aide: 'Équilibré : ombres et vue lointaine moyennes (réglage d’origine).' },
  { cle: 'eleve', nom: 'Élevé', aide: 'Ombres vivantes et occlusion ambiante, vue plus lointaine.' },
  { cle: 'ultra', nom: 'Ultra', aide: 'Le plus beau et le plus lourd : image nette, ombres fines.' },
]
export type Mode = 'auto' | 'clavier' | 'manette'
export const MODES: ReadonlyArray<{ id: Mode; nom: string; aide: string }> = [
  { id: 'auto', nom: 'Automatique', aide: 'Clavier, souris et manette marchent ensemble, selon ce que vous utilisez.' },
  { id: 'clavier', nom: 'Clavier', aide: 'Clavier et souris seulement : la manette est ignorée.' },
  { id: 'manette', nom: 'Manette', aide: 'Manette seulement : le clavier et la souris ne commandent plus le jeu.' },
]
export type Reglages = { touches: Record<ActionId, string>; noms: Record<string, string>; sensibilite: number; inverserY: boolean; mode: Mode }

const CLE = 'vice-reglages', CLE_QUALITE = 'boulogne-qualite'
const parDefaut = (): Reglages => ({ touches: Object.fromEntries(ACTIONS.map((a) => [a.id, a.defaut])) as Record<ActionId, string>, noms: {}, sensibilite: 1, inverserY: false, mode: 'auto' })

let cache: Reglages | null = null
export function lire(): Reglages {
  if (cache) return cache
  const base = parDefaut()
  try {
    const r = JSON.parse(localStorage.getItem(CLE) ?? 'null') as Partial<Reglages> | null
    if (r) {
      for (const a of ACTIONS) if (typeof r.touches?.[a.id] === 'string') base.touches[a.id] = r.touches[a.id]
      if (r.noms && typeof r.noms === 'object') base.noms = r.noms
      if (typeof r.sensibilite === 'number') base.sensibilite = Math.min(3, Math.max(0.2, r.sensibilite))
      base.inverserY = r.inverserY === true
      if (r.mode === 'clavier' || r.mode === 'manette') base.mode = r.mode
    }
  } catch { /* réglages abîmés : on repart des valeurs d'origine */ }
  return (cache = base)
}
export function enregistrer(r: Reglages) { cache = r; localStorage.setItem(CLE, JSON.stringify(r)) }
export const qualiteActuelle = () => new URLSearchParams(location.search).get('q') ?? localStorage.getItem(CLE_QUALITE) ?? 'moyen'
export const choisirQualite = (cle: string) => localStorage.setItem(CLE_QUALITE, cle)

// nom lisible d'une touche : le nom saisi par le joueur, sinon la disposition du clavier, sinon AZERTY pour une page en français
const AZERTY: Record<string, string> = { KeyW: 'Z', KeyA: 'Q', KeyZ: 'W', KeyQ: 'A', KeyS: 'S', KeyD: 'D', KeyE: 'E' }
const NOMS: Record<string, string> = { Space: 'Espace', ShiftLeft: 'Maj gauche', ShiftRight: 'Maj droite', ControlLeft: 'Ctrl gauche', ControlRight: 'Ctrl droite', AltLeft: 'Alt', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Enter: 'Entrée', Tab: 'Tab', Backspace: 'Retour' }
let disposition: { get(code: string): string | undefined } | null = null
void (navigator as unknown as { keyboard?: { getLayoutMap(): Promise<typeof disposition> } }).keyboard?.getLayoutMap().then((m) => { disposition = m }).catch(() => undefined)
export function nomTouche(code: string, r: Reglages = lire()): string {
  return r.noms[code] ?? NOMS[code] ?? disposition?.get(code)?.toUpperCase() ?? (navigator.language.startsWith('fr') ? AZERTY[code] : undefined) ?? code.replace(/^(Key|Digit)/, '')
}
export function nomDepuisEvenement(e: KeyboardEvent): string {
  return NOMS[e.code] ?? (e.key.length === 1 ? e.key.toUpperCase() : e.code.replace(/^(Key|Digit)/, ''))
}
