import { etat } from '../reglages/appliquer'
export { posteDe } from '../car-model'

// Place des yeux du conducteur dans le bus (repère du bus : avant = -z), réglable en jeu avec F4 et mémorisée.
const KEY = 'boulogne-bus-conducteur'
export const DEFAUT = { x: -0.78, y: 2.38, z: -4.45, volant: -0.15 }
const lu = (): typeof DEFAUT => {
  try { const v = JSON.parse(localStorage.getItem(KEY) ?? 'null'); if ([v?.x, v?.y, v?.z].every((n) => Number.isFinite(n))) return { x: v.x, y: v.y, z: v.z, volant: Number.isFinite(v.volant) ? v.volant : DEFAUT.volant } } catch { /* mémoire illisible : valeurs par défaut */ }
  return { ...DEFAUT }
}
export const poste = lu()

export function installerReglageConducteur(driven: () => { style: string } | null) {
  const panel = document.createElement('div')
  panel.style.cssText = 'position:fixed;left:20px;bottom:20px;width:min(320px,92vw);padding:14px;border-radius:10px;background:rgba(10,25,35,.92);color:#fff;font:14px system-ui,sans-serif;display:none;z-index:50'
  const title = document.createElement('div'); title.textContent = 'Place du conducteur et volant'; title.style.cssText = 'font-weight:700;margin-bottom:8px'
  panel.append(title)
  const rows: { key: keyof typeof DEFAUT; input: HTMLInputElement; out: HTMLSpanElement }[] = []
  const show = () => { for (const r of rows) { r.input.value = String(poste[r.key]); r.out.textContent = poste[r.key].toFixed(2) + ' m' } }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(poste)) } catch { /* stockage refusé : valable pour cette session */ } }
  for (const [key, label, min, max] of [['x', 'Gauche ← → droite', -1.3, 1.2], ['y', 'Bas ↓ ↑ haut', 1.2, 2.8], ['z', 'Avant ← → arrière', -5.4, -2.5], ['volant', 'Volant : bas ↓ ↑ haut', -0.5, 0.2]] as const) {
    const line = document.createElement('label'); line.style.cssText = 'display:block;margin:8px 0 0'
    const head = document.createElement('div'); head.style.cssText = 'display:flex;justify-content:space-between'
    const out = document.createElement('span'); out.style.opacity = '.8'
    head.append(label, out)
    const input = document.createElement('input'); input.type = 'range'; input.min = String(min); input.max = String(max); input.step = '0.01'; input.style.cssText = 'width:100%'
    input.addEventListener('input', () => { poste[key] = Number(input.value); out.textContent = poste[key].toFixed(2) + ' m'; save() })
    line.append(head, input); panel.append(line); rows.push({ key, input, out })
  }
  const actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:8px;margin-top:12px;align-items:center'
  const button = (text: string, action: () => void) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text
    b.style.cssText = 'padding:6px 10px;border-radius:6px;border:0;background:#1d3a4d;color:#fff;font-weight:600;cursor:pointer'; b.addEventListener('click', action); return b
  }
  const hint = document.createElement('span'); hint.textContent = 'F4 ou Échap : fermer. Cliquer sur le jeu pour reprendre la souris.'; hint.style.cssText = 'font-size:12px;opacity:.75;margin-top:8px;display:block'
  actions.append(button('Par défaut', () => { Object.assign(poste, DEFAUT); save(); show() }), button('Fermer', () => close()))
  panel.append(actions, hint); document.body.append(panel)
  // le jeu écoute les touches sur la fenêtre : on les arrête ici
  for (const type of ['keydown', 'keyup'] as const) panel.addEventListener(type, (e) => e.stopPropagation())
  panel.addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'F4') close() })
  const open = () => { etat.panneauOuvert = true; show(); panel.style.display = 'block'; document.exitPointerLock?.() }
  const close = () => { etat.panneauOuvert = false; panel.style.display = 'none'; (document.activeElement as HTMLElement | null)?.blur() }
  addEventListener('keydown', (e) => { if (e.code === 'F4' && !e.repeat && driven()?.style === 'bus') { e.preventDefault(); (panel.style.display === 'none' ? open : close)() } })
  setInterval(() => { if (panel.style.display !== 'none' && driven()?.style !== 'bus') close() }, 500) // on est descendu du bus
}
