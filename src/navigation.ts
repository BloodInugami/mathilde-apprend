import { animer, h } from './dom.ts'
import { icone } from './icones.ts'
import { seTaire } from './parole.ts'
import { sons } from './sons.ts'
import { bonbons, changerModeTest, changerMuet, estModeTest, estMuet } from './stockage.ts'

const compteur = h('span.nombre')
const bonbon = h('div.bonbons', { role: 'status' }, '🍬', compteur)
const maison = h('button.rond', { type: 'button', 'aria-label': "Retour à l'accueil", onclick: () => rentrer() }, icone('maison'))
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

/** Deux touchers plus proches que ça (en ms) sont un double toucher */
const DOUBLE_TOUCHER = 400

let enRetour = false
let afficherAccueil: () => HTMLElement

export function majBonbons(anime = false) {
  compteur.textContent = String(bonbons())
  bonbon.setAttribute('aria-label', `${bonbons()} bonbons`)
  if (anime) animer(bonbon, 'saute')
}

function majMuet() {
  muet.replaceChildren(icone(estMuet() ? 'muet' : 'son'))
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
  if (enRetour) return // un deuxième retour ferait sortir du jeu
  if (history.state?.ecran) {
    enRetour = true
    history.back()
  } else poser(afficherAccueil(), true)
}

function quitterModeTest() {
  changerModeTest(false)
  bandeau.hidden = true
  rentrer()
}

/**
 * Si un bouton disparaît quand on le touche, le deuxième coup d'un double toucher tomberait
 * sur ce qui a pris sa place (« Continuer », « Rejouer »…). On l'ignore.
 */
function ignorerDoublesTouchers(racine: HTMLElement) {
  let dernier: { bouton: HTMLButtonElement; quand: number } | undefined
  racine.addEventListener(
    'click',
    (e) => {
      const bouton = (e.target as Element).closest('button')
      if (!bouton) return
      const parti = dernier && (!dernier.bouton.isConnected || dernier.bouton.disabled)
      if (parti && bouton !== dernier!.bouton && e.timeStamp - dernier!.quand < DOUBLE_TOUCHER) {
        e.stopImmediatePropagation()
        return
      }
      dernier = { bouton, quand: e.timeStamp }
    },
    true,
  )
}

export function demarrer(racine: HTMLElement, accueil: () => HTMLElement) {
  afficherAccueil = accueil
  racine.replaceChildren(bandeau, h('header', {}, maison, bonbon, muet), zone)
  majMuet()
  ignorerDoublesTouchers(racine)
  // Petit son sur tous les boutons, sauf ceux qui ont déjà le leur (réponses) ou qui parlent (🔊).
  racine.addEventListener('click', (e) => {
    const bouton = (e.target as Element).closest('button')
    if (bouton && !bouton.matches('.choix, .lire, .maison')) sons.tap()
  })
  window.addEventListener('popstate', () => {
    enRetour = false
    poser(afficherAccueil(), true)
  })
  history.replaceState(null, '')
  poser(afficherAccueil(), true)
}
