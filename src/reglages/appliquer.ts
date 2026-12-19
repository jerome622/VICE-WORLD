// Applique les réglages au jeu sans toucher à son code : les touches choisies sont traduites en touches d'origine,
// la souris est ajustée à la lecture de movementX / movementY. À charger avant le jeu.
import { ACTIONS, lire } from './donnees'

// manette réelle (avant le filtre du mode Clavier), pour dire dans les réglages si elle est branchée
const vraieListe = typeof navigator.getGamepads === 'function' ? navigator.getGamepads.bind(navigator) : null
export const manetteConnectee = () => vraieListe ? Array.from(vraieListe()).find((g) => g?.connected)?.id ?? null : null

export const etat = { panneauOuvert: false } // le panneau lit lui-même les touches : rien ne doit être traduit pendant ce temps
let installe = false

export function installerReglages() {
  if (installe) return
  installe = true
  const traduire = (e: KeyboardEvent) => {
    if (!e.isTrusted || etat.panneauOuvert) return // les événements fabriqués ici ne sont pas retraités
    const r = lire()
    // mode Manette : les touches de déplacement ne commandent plus le jeu (Échap et le menu pause restent libres)
    if (r.mode === 'manette' && !document.querySelector('#pause.ouvert') && (ACTIONS.some((a) => a.canon.includes(e.code) || r.touches[a.id] === e.code))) {
      e.stopImmediatePropagation(); return
    }
    const lie = ACTIONS.find((a) => r.touches[a.id] === e.code)
    if (lie) {
      if (lie.defaut === e.code) return // touche d'origine, rien à changer
      e.stopImmediatePropagation(); e.preventDefault()
      ;(e.target ?? document.body).dispatchEvent(new KeyboardEvent(e.type, { code: lie.defaut, key: e.key, repeat: e.repeat, bubbles: true, cancelable: true }))
    } else if (ACTIONS.some((a) => r.touches[a.id] !== a.defaut && a.canon.includes(e.code))) {
      e.stopImmediatePropagation(); e.preventDefault() // ancienne touche d'une action déplacée : elle ne fait plus rien
    }
  }
  // mode Clavier : le jeu ne voit aucune manette
  if (vraieListe) Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => (lire().mode === 'clavier' ? [] : vraieListe()) })
  addEventListener('keydown', traduire, true)
  addEventListener('keyup', traduire, true)

  // souris : seulement quand le pointeur est capturé par le jeu
  for (const [axe, signe] of [['movementX', false], ['movementY', true]] as const) {
    const d = Object.getOwnPropertyDescriptor(MouseEvent.prototype, axe)
    if (!d?.get) continue
    const lecture = d.get
    Object.defineProperty(MouseEvent.prototype, axe, {
      ...d,
      get(this: MouseEvent) {
        const v = lecture.call(this) as number
        if (!document.pointerLockElement) return v
        const r = lire()
        if (r.mode === 'manette') return 0
        return v * r.sensibilite * (signe && r.inverserY ? -1 : 1)
      },
    })
  }
}
