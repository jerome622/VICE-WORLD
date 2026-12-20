// Écran de chargement et menu pause de Boulogne-sur-Mer. Tout est posé autour du jeu : main.ts n'est pas touché.
import './ecrans.css'
import { installerReglages, etat as etatReglages } from '../reglages/appliquer'
import { ouvrirReglages } from '../reglages/panneau'

const query = new URLSearchParams(location.search)

if (query.get('boulogne') === '1') {
  installerReglages() // touches et souris choisies, avant que le jeu ne lise quoi que ce soit
  // ---- à installer avant main.ts : la pause fige les images (le jeu avance par requestAnimationFrame) et les sons
  let enPause = false
  const attente: FrameRequestCallback[] = []
  const vraiRaf = window.requestAnimationFrame.bind(window)
  window.requestAnimationFrame = (cb) => { if (!enPause) return vraiRaf(cb); attente.push(cb); return 0 }
  const sons: AudioContext[] = []
  const VraiAudio = window.AudioContext
  window.AudioContext = class extends VraiAudio { constructor(...a: ConstructorParameters<typeof AudioContext>) { super(...a); sons.push(this) } }

  const hud = document.querySelector<HTMLElement>('#hud')

  // ---- chargement
  const chargement = document.querySelector<HTMLElement>('#chargement') ?? document.createElement('div') // dans boulogne.html : visible dès le premier affichage
  let pret = false
  const rempli = chargement.querySelector<HTMLElement>('.rempli')
  const texte = chargement.querySelector<HTMLElement>('#ch-texte')
  const pct = chargement.querySelector<HTMLElement>('#ch-pct')
  // étape du jeu (window.__chargement, tenu par main.ts) -> [pourcentage atteint, texte affiché]
  const PHASES: Array<[RegExp, number, string]> = [
    [/^liste des secteurs/, 4, 'Lecture de la carte'],
    [/^ciel et rendu/, 10, 'Préparation du ciel'],
    [/^matériaux/, 16, 'Chargement des matériaux'],
    [/^envoi des textures/, 24, 'Envoi des textures'],
    [/^monuments et port/, 38, 'Monuments et port'],
  ]
  const lireEtat = () => (window as unknown as { __etat?: () => { charge: boolean; secteurs: Array<{ pret: boolean }> } }).__etat?.()
  let valeur = 2, dernierChangement = performance.now()
  const afficher = (p: number, msg: string) => {
    if (p > valeur) { valeur = p; dernierChangement = performance.now() } // la barre ne recule jamais
    else valeur = Math.min(valeur + 0.04, p + 20, 97) // avance lentement entre deux vraies étapes : on voit que ça travaille
    const attente = performance.now() - dernierChangement > 6000 ? ' — toujours en cours…' : ''
    if (rempli) rempli.style.width = `${valeur}%`
    if (texte) texte.textContent = msg + attente
    if (pct) pct.textContent = `${Math.round(valeur)} %`
  }
  const finirChargement = () => {
    if (pret) return
    pret = true
    clearInterval(suivi)
    afficher(100, 'Prêt')
    setTimeout(() => chargement.classList.add('fini'), 350)
    setTimeout(() => chargement.remove(), 1200)
  }
  const debutAttente = { t: 0 }
  const suivi = setInterval(() => {
    const t = hud?.textContent ?? ''
    if (/^erreur/i.test(t)) return finirChargement() // l'erreur doit rester lisible
    const etapes = (window as unknown as { __chargement?: Array<[string, number]> }).__chargement
    const nom = etapes?.at(-1)?.[0]
    if (t.startsWith('BOULOGNE-SUR-MER')) {
      // monde affiché : on attend les secteurs proches (15 s au plus), la barre va de 92 à 99 %
      if (!debutAttente.t) debutAttente.t = performance.now()
      const e = lireEtat()
      const prets = e ? e.secteurs.filter((s) => s.pret).length / Math.max(1, e.secteurs.length) : 0
      if ((e && e.charge && prets === 1) || performance.now() - debutAttente.t > 15000) return finirChargement()
      afficher(95 + prets * 4, `Derniers détails du quartier`)
    } else if (nom) {
      const e = lireEtat() // dispo dès « programmes graphiques » : on suit alors les vrais secteurs autour du joueur
      if (e && e.secteurs.length) {
        const prets = e.secteurs.filter((s) => s.pret).length
        afficher(45 + 50 * prets / e.secteurs.length, `Chargement du quartier : ${prets}/${e.secteurs.length} secteurs`)
      } else {
        const phase = PHASES.find(([re]) => re.test(nom))
        afficher(phase?.[1] ?? 40, phase?.[2] ?? 'Préparation des graphismes')
      }
    }
  }, 150)

  // ---- pause (seulement en jeu)
  if (query.get('jeu') === '1') installerPause()

  function installerPause() {
    const pause = document.createElement('div')
    pause.id = 'pause'
    pause.innerHTML = '<div class="panneau"><h2>PAUSE</h2><ul></ul></div>'
    document.body.append(pause)
    const liste = pause.querySelector('ul')!

    type Entree = { texte: string; coche?: boolean; action: () => void }
    const principal = (): Entree[] => [
      { texte: 'Reprendre', action: reprendre },
      { texte: 'Nouvelle partie', action: () => location.reload() },
      { texte: 'Options', action: () => ouvrirReglages({ // clavier, souris, qualité ; un changement de qualité recharge le jeu
        surQualite: () => { const u = new URL(location.href); u.searchParams.delete('q'); location.replace(u) },
        surFermeture: () => boutons[2]?.focus(),
      }) },
      { texte: 'Quitter', action: () => location.replace('/') },
    ]
    let boutons: HTMLButtonElement[] = []
    const choisir = (b: HTMLButtonElement) => { for (const x of boutons) x.classList.toggle('actif', x === b) } // le trait coloré suit la souris et les flèches
    function afficher(entrees: Entree[]) {
      liste.replaceChildren(...entrees.map((e) => {
        const li = document.createElement('li')
        const b = document.createElement('button')
        b.type = 'button'
        b.textContent = e.texte
        if (e.coche) { const c = document.createElement('span'); c.className = 'coche'; c.textContent = '✓'; b.append(c) }
        b.addEventListener('click', e.action)
        b.addEventListener('mouseenter', () => choisir(b))
        b.addEventListener('focus', () => choisir(b))
        li.append(b)
        return li
      }))
      boutons = [...liste.querySelectorAll('button')]
      boutons[0]!.focus()
      choisir(boutons[0]!)
    }

    function mettreEnPause() {
      if (enPause || !pret) return
      enPause = true
      for (const c of sons) void c.suspend()
      afficher(principal())
      pause.classList.add('ouvert')
    }
    function reprendre() {
      if (!enPause) return
      enPause = false
      pause.classList.remove('ouvert')
      for (const c of sons) void c.resume()
      for (const cb of attente.splice(0)) vraiRaf(cb)
      void Promise.resolve(document.querySelector('canvas')?.requestPointerLock()).catch(() => undefined) // appelé depuis un clic ou une touche : autorisé
    }

    // Échap libère la souris : c'est le signal de la pause
    let verrouille = false
    document.addEventListener('pointerlockchange', () => {
      const v = Boolean(document.pointerLockElement)
      if (verrouille && !v && !etatReglages.panneauOuvert) mettreEnPause()
      verrouille = v
    })
    addEventListener('keydown', (e) => {
      if (etatReglages.panneauOuvert) return // le panneau Réglages gère ses touches
      if (!enPause) { if (e.code === 'Escape' && !e.repeat) mettreEnPause(); return }
      e.stopImmediatePropagation() // le jeu n'entend rien pendant la pause
      if (e.code === 'Escape') { e.preventDefault(); reprendre() }
      else if (e.code === 'ArrowDown' || e.code === 'ArrowUp') {
        e.preventDefault()
        const i = boutons.indexOf(document.activeElement as HTMLButtonElement)
        boutons[(i + (e.code === 'ArrowDown' ? 1 : boutons.length - 1)) % boutons.length]!.focus()
      }
    }, true)
    addEventListener('keyup', (e) => { if (enPause) e.stopImmediatePropagation() }, true)
  }
}
