import './panneau.css'
import { ACTIONS, MODES, QUALITES, choisirQualite, enregistrer, lire, nomDepuisEvenement, nomTouche, qualiteActuelle, type ActionId } from './donnees'
import { etat, manetteConnectee } from './appliquer'

type Options = { surQualite?: () => void; surFermeture?: () => void } // en jeu, un changement de qualité recharge la page

export function ouvrirReglages(opt: Options = {}) {
  if (etat.panneauOuvert) return
  etat.panneauOuvert = true
  let onglet: 'clavier' | 'souris' | 'qualite' = 'clavier'
  let attente: ActionId | null = null

  const fond = document.createElement('div')
  fond.className = 'rg-fond'
  fond.innerHTML = '<div class="rg" role="dialog" aria-modal="true" aria-label="Réglages"><h2>Réglages</h2><div class="rg-onglets" role="tablist"></div><div class="rg-corps"></div><div class="rg-pied"><button type="button" class="rz">Valeurs d’origine</button><button type="button" class="fermer">Fermer</button></div></div>'
  document.body.append(fond)
  const onglets = fond.querySelector<HTMLElement>('.rg-onglets')!
  const corps = fond.querySelector<HTMLElement>('.rg-corps')!

  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, classe = '', texte = '') => { const e = document.createElement(tag); if (classe) e.className = classe; if (texte) e.textContent = texte; return e }

  function dessiner() {
    onglets.replaceChildren(...([['clavier', 'Clavier'], ['souris', 'Souris'], ['qualite', 'Qualité']] as const).map(([id, nom]) => {
      const b = el('button', '', nom); b.type = 'button'; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', String(id === onglet))
      b.addEventListener('click', () => { attente = null; onglet = id; dessiner() })
      return b
    }))
    corps.replaceChildren(onglet === 'clavier' ? clavier() : onglet === 'souris' ? souris() : qualite())
  }

  function clavier() {
    const r = lire(), boite = el('div')
    boite.append(el('p', 'rg-titre', 'Commande du jeu'))
    for (const m of MODES) {
      const b = el('button', 'rg-choix'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(m.id === r.mode))
      const t = el('div'); t.append(el('b', '', m.nom), el('span', '', m.aide)); b.append(t)
      b.addEventListener('click', () => { enregistrer({ ...lire(), mode: m.id }); dessiner() })
      boite.append(b)
    }
    const nom = manetteConnectee()
    boite.append(el('p', 'rg-note', nom ? `Manette détectée : ${nom}` : 'Aucune manette détectée (branchez-la, puis appuyez sur un de ses boutons).'))
    boite.append(el('p', 'rg-titre', 'Touches du clavier'))
    for (const a of ACTIONS) {
      const l = el('div', 'rg-ligne'), b = el('button', 'rg-touche' + (attente === a.id ? ' attente' : ''), attente === a.id ? 'Appuyez sur une touche…' : nomTouche(r.touches[a.id], r))
      b.type = 'button'
      b.addEventListener('click', () => { attente = attente === a.id ? null : a.id; dessiner() })
      l.append(el('span', '', a.nom), b); boite.append(l)
    }
    boite.append(el('p', 'rg-note', 'Cliquez sur une touche puis appuyez sur la nouvelle. Si elle est déjà prise, les deux actions échangent leurs touches. Échap annule.'))
    return boite
  }

  function souris() {
    const r = lire(), boite = el('div')
    const l1 = el('div', 'rg-ligne'), val = el('span', 'rg-valeur', `${r.sensibilite.toFixed(1)}×`)
    const cur = el('input'); cur.type = 'range'; cur.min = '0.2'; cur.max = '3'; cur.step = '0.1'; cur.value = String(r.sensibilite); cur.setAttribute('aria-label', 'Sensibilité de la souris')
    cur.addEventListener('input', () => { const v = Number(cur.value); enregistrer({ ...lire(), sensibilite: v }); val.textContent = `${v.toFixed(1)}×` })
    const droite = el('span'); droite.append(cur, val)
    l1.append(el('span', '', 'Sensibilité'), droite)
    const l2 = el('div', 'rg-ligne'), cb = el('input'); cb.type = 'checkbox'; cb.checked = r.inverserY; cb.setAttribute('aria-label', 'Inverser l’axe vertical')
    cb.addEventListener('change', () => enregistrer({ ...lire(), inverserY: cb.checked }))
    l2.append(el('span', '', 'Inverser l’axe vertical (haut / bas)'), cb)
    boite.append(l1, l2, el('p', 'rg-note', '1,0× est la sensibilité d’origine. Ces réglages jouent quand la souris est capturée par le jeu (un clic dans la fenêtre).'))
    return boite
  }

  function qualite() {
    const boite = el('div'), actuel = qualiteActuelle()
    for (const q of QUALITES) {
      const b = el('button', 'rg-choix'); b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(q.cle === actuel))
      const t = el('div'); t.append(el('b', '', q.nom), el('span', '', q.aide)); b.append(t)
      b.addEventListener('click', () => {
        if (q.cle === actuel) return
        choisirQualite(q.cle)
        if (opt.surQualite) opt.surQualite(); else dessiner()
      })
      boite.append(b)
    }
    boite.append(el('p', 'rg-note', opt.surQualite ? 'Un changement recharge Boulogne-sur-Mer.' : 'Appliqué au prochain lancement de Boulogne-sur-Mer.'))
    return boite
  }

  function fermer() {
    removeEventListener('keydown', touche, true)
    fond.remove()
    etat.panneauOuvert = false
    opt.surFermeture?.()
  }

  function touche(e: KeyboardEvent) {
    e.stopImmediatePropagation() // le jeu n'entend rien pendant les réglages
    if (!e.isTrusted) return
    if (attente) {
      e.preventDefault()
      if (e.code === 'Escape') { attente = null; return dessiner() }
      const r = lire(), a = attente, ancienne = r.touches[a]
      const autre = ACTIONS.find((x) => x.id !== a && r.touches[x.id] === e.code)
      const suivante = { ...r, touches: { ...r.touches, [a]: e.code }, noms: { ...r.noms, [e.code]: nomDepuisEvenement(e) } }
      if (autre) suivante.touches[autre.id] = ancienne // échange
      enregistrer(suivante); attente = null; return dessiner()
    }
    if (e.code === 'Escape') { e.preventDefault(); fermer() }
  }
  addEventListener('keydown', touche, true)
  addEventListener('keyup', (e) => { if (etat.panneauOuvert) e.stopImmediatePropagation() }, true)

  fond.addEventListener('mousedown', (e) => { if (e.target === fond) fermer() })
  fond.querySelector('.fermer')!.addEventListener('click', fermer)
  fond.querySelector('.rz')!.addEventListener('click', () => {
    // touches et souris reviennent aux valeurs d'origine ; la qualité reste, elle recharge le jeu
    const r = lire(); enregistrer({ touches: Object.fromEntries(ACTIONS.map((a) => [a.id, a.defaut])) as typeof r.touches, noms: {}, sensibilite: 1, inverserY: false, mode: 'auto' }); attente = null; dessiner()
  })
  dessiner()
  fond.querySelector<HTMLElement>('.fermer')!.focus()
}
