import './accueil.css'
import { ouvrirReglages } from '../reglages/panneau'
import { etat } from '../reglages/appliquer'
import { MODES, enregistrer, lire } from '../reglages/donnees'

// Chaque monde a sa propre page ; null = monde pas encore disponible
const MONDES: Record<string, string | null> = {
  normal: '/monde.html',
  boulogne: '/boulogne.html?boulogne=1&jeu=1',
  world6: null,
}

const scene = document.querySelector<HTMLElement>('#scene')!
const cartes = [...document.querySelectorAll<HTMLButtonElement>('.carte')]
const logos = [...document.querySelectorAll<HTMLElement>('#logo img')]
const fonds = [...document.querySelectorAll<HTMLElement>('.fond')]
const jouer = document.querySelector<HTMLButtonElement>('#jouer')!
const info = document.querySelector<HTMLElement>('#info')!
let choix = 'boulogne'

const echelle = () => scene.style.setProperty('--echelle', String(Math.min(innerWidth / 1672, innerHeight / 941)))
addEventListener('resize', echelle)
echelle()

function choisir(monde: string) {
  choix = monde
  for (const c of cartes) {
    const on = c.dataset.monde === monde
    c.classList.toggle('choisie', on)
    c.setAttribute('aria-checked', String(on))
  }
  for (const f of fonds) f.classList.toggle('actif', f.dataset.monde === monde)
  for (const l of logos) l.classList.toggle('actif', l.dataset.monde === monde)
  const dispo = MONDES[monde] !== null
  jouer.disabled = !dispo
  jouer.textContent = dispo ? 'JOUER' : 'BIENTÔT'
  info.textContent = dispo ? '' : 'Ce monde n’est pas encore disponible.'
}

function lancer() {
  const lien = MONDES[choix]
  if (lien) location.replace(lien) // sans historique : chaque monde est libéré en le quittant
}

for (const c of cartes) {
  c.addEventListener('click', () => choisir(c.dataset.monde!))
  c.addEventListener('dblclick', lancer)
}
jouer.addEventListener('click', lancer)
document.querySelector<HTMLButtonElement>('#reglages')!.addEventListener('click', () => ouvrirReglages({ surFermeture: () => { majCommande(); document.querySelector<HTMLButtonElement>('#reglages')!.focus() } }))
addEventListener('keydown', (e) => {
  if (etat.panneauOuvert) return
  const i = cartes.findIndex((c) => c.dataset.monde === choix)
  if (e.key === 'ArrowLeft') choisir(cartes[(i + cartes.length - 1) % cartes.length]!.dataset.monde!)
  else if (e.key === 'ArrowRight') choisir(cartes[(i + 1) % cartes.length]!.dataset.monde!)
  else if (e.key === 'Enter' && document.activeElement?.tagName !== 'BUTTON') lancer()
})
// bouton de mode de commande : un clic passe au suivant (Automatique, Clavier, Manette)
const commande = document.querySelector<HTMLButtonElement>('#commande')!
// logos pleins (trous découpés) : manette, clavier, ou les deux pour Automatique
const cercle = (x: number, y: number, r: number) => `M${x - r},${y} a${r},${r} 0 1,0 ${2 * r},0 a${r},${r} 0 1,0 ${-2 * r},0 Z`
const rect = (x: number, y: number, w: number, h: number) => `M${x},${y} h${w} v${h} h${-w} Z`
const MANETTE = 'M28,30 C18,30 10,40 8,58 L5,74 C4,82 12,88 19,83 L32,68 H68 L81,83 C88,88 96,82 95,74 L92,58 C90,40 82,30 72,30 Z M27,40 h6 v5 h5 v6 h-5 v5 h-6 v-5 h-5 v-6 h5 Z ' + cercle(68, 44, 4.5) + cercle(77, 53, 4.5)
const CLAVIER = 'M12,28 h76 a6,6 0 0 1 6,6 v36 a6,6 0 0 1 -6,6 h-76 a6,6 0 0 1 -6,-6 v-36 a6,6 0 0 1 6,-6 Z ' + [16, 28, 40, 52, 64, 76].map((x) => rect(x, 35, 8, 8)).join(' ') + ' ' + [22, 34, 46, 58, 70].map((x) => rect(x, 47, 8, 8)).join(' ') + ' ' + rect(28, 59, 44, 8)
const logo = (corps: string) => `<svg viewBox="0 0 100 100" width="64" height="64" aria-hidden="true"><defs><linearGradient id="gc" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#38e8ff"/><stop offset="1" stop-color="#e83cff"/></linearGradient></defs><g fill="url(#gc)" fill-rule="evenodd">${corps}</g></svg>`
const LOGOS: Record<string, string> = {
  auto: logo(`<path transform="translate(-2,26) scale(0.55)" d="${MANETTE}"/><path transform="translate(47,26) scale(0.55)" d="${CLAVIER}"/>`),
  clavier: logo(`<path d="${CLAVIER}"/>`),
  manette: logo(`<path d="${MANETTE}"/>`),
}
const majCommande = () => { const m = MODES.find((x) => x.id === lire().mode)!; commande.innerHTML = LOGOS[m.id]!; commande.title = `Commande : ${m.nom}. ${m.aide} (cliquer pour changer)`; commande.setAttribute('aria-label', `Mode de commande : ${m.nom}. Cliquer pour changer.`) }
commande.addEventListener('click', () => { enregistrer({ ...lire(), mode: MODES[(MODES.findIndex((x) => x.id === lire().mode) + 1) % MODES.length]!.id }); majCommande() })
majCommande()
choisir(choix)
