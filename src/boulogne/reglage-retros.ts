import { etat } from '../reglages/appliquer'
import { NOMS_RETROS, appliquerRetros, retros } from '../retroviseurs-bus'

// Réglage des rétroviseurs du bus (F3) : on incline chaque miroir, comme avec la commande d'un vrai bus. Mémorisé.
export function installerReglageRetros(driven: () => { style: string } | null) {
  const panel = document.createElement('div')
  panel.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:20px;width:min(700px,94vw);padding:12px 14px;border-radius:10px;background:rgba(10,25,35,.92);color:#fff;font:14px system-ui,sans-serif;display:none;z-index:50'
  const title = document.createElement('div'); title.textContent = 'Rétroviseurs'; title.style.cssText = 'font-weight:700'
  const grille = document.createElement('div'); grille.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:6px'
  panel.append(title, grille)
  const rows: { nom: (typeof NOMS_RETROS)[number]; cle: 'h' | 'v'; input: HTMLInputElement; out: HTMLSpanElement }[] = []
  const show = () => { for (const r of rows) { r.input.value = String(retros[r.nom][r.cle]); r.out.textContent = retros[r.nom][r.cle].toFixed(1) + '°' } }
  for (const nom of NOMS_RETROS) {
    const col = document.createElement('div')
    const sub = document.createElement('div'); sub.textContent = 'Rétroviseur ' + nom; sub.style.cssText = 'font-weight:600'
    col.append(sub); grille.append(col)
    for (const [cle, label] of [['h', 'Gauche ← → droite'], ['v', 'Bas ↓ ↑ haut']] as const) {
      const line = document.createElement('label'); line.style.cssText = 'display:block;margin:4px 0 0;font-size:13px'
      const head = document.createElement('div'); head.style.cssText = 'display:flex;justify-content:space-between'
      const out = document.createElement('span'); out.style.opacity = '.8'
      head.append(label, out)
      const input = document.createElement('input'); input.type = 'range'; input.min = '-15'; input.max = '15'; input.step = '0.5'; input.style.cssText = 'width:100%'
      input.addEventListener('input', () => { retros[nom][cle] = Number(input.value); out.textContent = retros[nom][cle].toFixed(1) + '°'; appliquerRetros() })
      line.append(head, input); col.append(line); rows.push({ nom, cle, input, out })
    }
  }
  const actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:8px;margin-top:12px'
  const button = (text: string, action: () => void) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text
    b.style.cssText = 'padding:6px 10px;border-radius:6px;border:0;background:#1d3a4d;color:#fff;font-weight:600;cursor:pointer'; b.addEventListener('click', action); return b
  }
  const hint = document.createElement('span'); hint.textContent = 'F3 ou Échap : fermer. Cliquer sur le jeu pour reprendre la souris.'; hint.style.cssText = 'font-size:12px;opacity:.75;margin-top:8px;display:block'
  actions.append(button('Par défaut', () => { for (const n of NOMS_RETROS) retros[n] = { h: 0, v: 0 }; appliquerRetros(); show() }), button('Fermer', () => close()))
  panel.append(actions, hint); document.body.append(panel)
  for (const type of ['keydown', 'keyup'] as const) panel.addEventListener(type, (e) => e.stopPropagation())
  panel.addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'F3') close() })
  const open = () => { etat.panneauOuvert = true; show(); panel.style.display = 'block'; document.exitPointerLock?.() }
  const close = () => { etat.panneauOuvert = false; panel.style.display = 'none'; (document.activeElement as HTMLElement | null)?.blur() }
  addEventListener('keydown', (e) => { if (e.code === 'F3' && !e.repeat && driven()?.style === 'bus') { e.preventDefault(); (panel.style.display === 'none' ? open : close)() } })
  setInterval(() => { if (panel.style.display !== 'none' && driven()?.style !== 'bus') close() }, 500) // on est descendu du bus
}
