import { animer, h } from './dom.ts'
import { seTaire } from './parole.ts'
import { sons } from './sons.ts'
import { bonbons, changerModeTest, changerMuet, estModeTest, estMuet } from './stockage.ts'

const compteur = h('span.nombre')
const bonbon = h('div.bonbons', { role: 'status' }, '🍬', compteur)
const maison = h('button.rond', { type: 'button', 'aria-label': "Retour à l'accueil", onclick: () => rentrer() }, '🏠')
const muet = h('button.rond', {
  type: 'button',
  onclick: () => {
    changerMuet()
    majMuet()
  },
})
const bandeau = h(
  'div.bandeau-test',
  {},
  h('strong', {}, 'MODE TEST'),
  h('button', { type: 'button', onclick: quitterModeTest }, 'Quitter'),
)
const zone = h('main')

let afficherAccueil: () => HTMLElement

export function majBonbons(anime = false) {
  compteur.textContent = String(bonbons())
  bonbon.setAttribute('aria-label', `${bonbons()} bonbons`)
  if (anime) animer(bonbon, 'saute')
}

function majMuet() {
  muet.textContent = estMuet() ? '🔕' : '🔔'
  muet.setAttribute('aria-label', estMuet() ? 'Remettre les sons' : 'Couper les sons')
}

function poser(contenu: HTMLElement, accueil: boolean) {
  seTaire()
  maison.style.visibility = accueil ? 'hidden' : ''
  bandeau.hidden = !estModeTest()
  majBonbons()
  zone.replaceChildren(contenu)
  window.scrollTo(0, 0)
}

/** Affiche un écran. Le bouton « retour » du téléphone ramène à l'accueil. */
export function aller(contenu: HTMLElement) {
  if (!history.state?.ecran) history.pushState({ ecran: true }, '')
  poser(contenu, false)
}

export function rentrer() {
  if (history.state?.ecran) history.back()
  else poser(afficherAccueil(), true)
}

function quitterModeTest() {
  changerModeTest(false)
  bandeau.hidden = true
  rentrer()
}

export function demarrer(racine: HTMLElement, accueil: () => HTMLElement) {
  afficherAccueil = accueil
  racine.replaceChildren(bandeau, h('header', {}, maison, bonbon, muet), zone)
  majMuet()
  // Petit son sur tous les boutons, sauf ceux qui ont déjà le leur (réponses) ou qui parlent (🔊).
  racine.addEventListener('click', (e) => {
    const bouton = (e.target as Element).closest('button')
    if (bouton && !bouton.matches('.choix, .lire, .maison')) sons.tap()
  })
  window.addEventListener('popstate', () => poser(afficherAccueil(), true))
  history.replaceState(null, '')
  poser(afficherAccueil(), true)
}
