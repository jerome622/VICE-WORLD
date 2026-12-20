import { busScreen } from '../car-model'
import { etat } from '../reglages/appliquer'

// Petit menu de l'écran du bus (touche M quand on conduit le bus) : le texte écrit s'affiche sur l'écran de l'avant et sur celui de l'intérieur ; la petite case sert à l'écran de l'arrière (4 lettres ou chiffres).
const PRESETS = ['A  STATION LIANE', 'HORS SERVICE', 'BOULOGNE CENTRE', 'SERVICE SPECIAL', 'MARINÉO']

export function installerEcranBus(driven: () => { style: string } | null) {
  const panel = document.createElement('div')
  panel.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);width:min(440px,92vw);padding:14px;border-radius:10px;background:rgba(10,25,35,.92);color:#fff;font:14px system-ui,sans-serif;display:none;z-index:50'
  const title = document.createElement('div'); title.textContent = "Écran du bus"; title.style.cssText = 'font-weight:700;margin-bottom:8px'
  const input = document.createElement('input')
  input.type = 'text'; input.maxLength = 120; input.placeholder = 'Texte à afficher'
  input.style.cssText = 'width:100%;box-sizing:border-box;padding:8px;border-radius:6px;border:0;font:700 16px "Courier New",monospace;background:#0b0c0e;color:#ffa326'
  const rearRow = document.createElement('div'); rearRow.style.cssText = 'display:flex;gap:8px;align-items:center;margin-top:10px'
  const rearLabel = document.createElement('span'); rearLabel.textContent = 'Écran arrière (4 max) :'; rearLabel.style.cssText = 'font-size:13px;flex:1'
  const rearInput = document.createElement('input')
  rearInput.type = 'text'; rearInput.maxLength = 4; rearInput.placeholder = '12'
  rearInput.style.cssText = 'width:84px;box-sizing:border-box;padding:8px;border-radius:6px;border:0;font:700 16px "Courier New",monospace;background:#0b0c0e;color:#ffa326;text-align:center;text-transform:uppercase'
  rearRow.append(rearLabel, rearInput)
  const presets = document.createElement('div'); presets.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:10px 0'
  const button = (label: string, action: () => void) => {
    const b = document.createElement('button'); b.textContent = label; b.type = 'button'
    b.style.cssText = 'padding:6px 10px;border-radius:6px;border:0;background:#1d3a4d;color:#fff;font-weight:600;cursor:pointer'
    b.addEventListener('click', action); return b
  }
  const apply = () => { busScreen.set(input.value); input.value = busScreen.text; busScreen.setRear(rearInput.value); rearInput.value = busScreen.rear.trim() }
  for (const text of PRESETS) presets.append(button(text.replace(/\s+/g, ' '), () => { input.value = text; apply() }))
  const actions = document.createElement('div'); actions.style.cssText = 'display:flex;gap:8px;align-items:center'
  const hint = document.createElement('span'); hint.textContent = 'Échap : fermer. Puis cliquer sur le jeu pour reprendre la souris.'; hint.style.cssText = 'font-size:12px;opacity:.75;flex:1'
  actions.append(button('Afficher', apply), button('Fermer', () => close()), hint)
  panel.append(title, input, rearRow, presets, actions)
  document.body.append(panel)
  // le jeu écoute les touches sur la fenêtre : les arrêter ici pour que taper du texte ne fasse pas conduire
  for (const type of ['keydown', 'keyup'] as const) panel.addEventListener(type, (e) => e.stopPropagation())
  for (const field of [input, rearInput]) field.addEventListener('keydown', (e) => { if (e.code === 'Enter') apply(); if (e.code === 'Escape') close() })
  panel.addEventListener('keydown', (e) => { if (e.code === 'Escape' || e.code === 'KeyM' && e.target !== input && e.target !== rearInput) close() })

  // panneauOuvert : le menu Pause du jeu ne prend ni Échap ni la souris libérée pendant qu'on écrit
  const open = () => { etat.panneauOuvert = true; panel.style.display = 'block'; input.value = busScreen.text.trim(); rearInput.value = busScreen.rear.trim(); document.exitPointerLock?.(); input.focus(); input.select() }
  const close = () => { etat.panneauOuvert = false; panel.style.display = 'none'; input.blur() }
  addEventListener('keydown', (e) => { if (e.code === 'KeyM' && !e.repeat && driven()?.style === 'bus') (panel.style.display === 'none' ? open : close)() })
  setInterval(() => { if (panel.style.display !== 'none' && driven()?.style !== 'bus') close() }, 500) // on est descendu du bus
}
