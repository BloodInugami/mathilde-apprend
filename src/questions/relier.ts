import { dessin } from '../dessins.ts'
import { h, riche } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import { melanger } from '../partie.ts'
import { sons } from '../sons.ts'
import { aDesLettres } from '../texte.ts'
import type { QuestionRelier } from '../types.ts'
import { enonce, plusTard, textePaires, type TypeQuestion } from './commun.ts'
import { glissable } from './glisser.ts'

const COULEURS = ['#e8833a', '#4a7bd0', '#a3327a', '#2f9e6e']
const ERREURS_PERMISES = 1

interface Bout {
  paire: number
  cote: 0 | 1
  rang: number
  bouton: HTMLButtonElement
  relie: boolean
}

export const relier: TypeQuestion<QuestionRelier> = {
  afficher(q, { repondre }) {
    let choisi: Bout | undefined
    let erreurs = 0
    let restantes = q.paires.length
    const bouts = new Map<Element, Bout>()

    // Le dessin occupe l'espace entre les colonnes. Une rangée y mesure 1 de haut, et la largeur vaut 1.
    const fils = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    fils.setAttribute('viewBox', `0 0 1 ${q.paires.length}`)
    fils.setAttribute('preserveAspectRatio', 'none')
    fils.setAttribute('aria-hidden', 'true')

    const pointDe = (b: Bout) => ({ x: b.cote, y: b.rang + 0.5 })
    function tracer(a: { x: number; y: number }, b: { x: number; y: number }, couleur: string, classe = '') {
      const trait = document.createElementNS('http://www.w3.org/2000/svg', 'line')
      for (const [nom, v] of Object.entries({ x1: a.x, y1: a.y, x2: b.x, y2: b.y })) trait.setAttribute(nom, String(v))
      trait.setAttribute('stroke', couleur)
      trait.setAttribute('class', classe)
      fils.append(trait)
      return trait
    }

    function choisir(b: Bout | undefined) {
      choisi?.bouton.classList.remove('choisie')
      choisi = b
      b?.bouton.classList.add('choisie')
    }

    function toucher(b: Bout) {
      if (b.relie) return
      if (!choisi || choisi.cote === b.cote) choisir(b)
      else essayer(choisi, b)
    }

    function essayer(a: Bout, b: Bout) {
      choisir(undefined)
      if (a.paire !== b.paire) {
        erreurs++
        sons.erreur()
        const trait = tracer(pointDe(a), pointDe(b), '#e07f78', 'rate')
        plusTard(zone, 800, () => trait.remove())
        return
      }
      const couleur = COULEURS[a.paire % COULEURS.length]
      tracer(pointDe(a), pointDe(b), couleur)
      for (const x of [a, b]) {
        x.relie = true
        x.bouton.classList.add('relie')
        x.bouton.style.setProperty('--c', couleur)
      }
      sons.range()
      if (--restantes > 0) return
      for (const x of bouts.values()) x.bouton.disabled = true
      plusTard(zone, 450, () => repondre(erreurs <= ERREURS_PERMISES))
    }

    function creer(texte: string, paire: number, cote: 0 | 1, rang: number) {
      const bouton = h<HTMLButtonElement>(
        'button.a-relier',
        { type: 'button' },
        dessin(texte),
        h('span', {}, ...riche(texte)),
      )
      const b: Bout = { paire, cote, rang, bouton, relie: false }
      bouts.set(bouton, b)
      let fil: SVGLineElement | undefined
      const couper = () => {
        fil?.remove()
        fil = undefined
      }
      glissable(bouton, {
        fixe: true,
        toucher: () => toucher(b),
        debut: () => {
          if (!b.relie) choisir(b)
        },
        bouger(e) {
          if (b.relie) return
          const cadre = fils.getBoundingClientRect()
          fil ??= tracer(pointDe(b), pointDe(b), '#0e6377')
          fil.setAttribute('x2', String((e.clientX - cadre.left) / cadre.width))
          fil.setAttribute('y2', String(((e.clientY - cadre.top) / cadre.height) * q.paires.length))
        },
        lacher(sous) {
          couper()
          const cible = bouts.get(sous('.a-relier') ?? bouton)!
          if (!b.relie && !cible.relie && cible.cote !== b.cote) essayer(b, cible)
        },
        annuler: couper,
      })
      return h('div.bout', {}, bouton, aDesLettres(texte) && boutonLire(texte))
    }

    const colonne = (cote: 0 | 1) =>
      h(
        `div.colonne${cote ? '.droite' : ''}`,
        {},
        ...melanger(q.paires.map((p, paire) => ({ texte: p[cote], paire }))).map((x, rang) =>
          creer(x.texte, x.paire, cote, rang),
        ),
      )
    const zone = h('div.question', {}, enonce(q.consigne), h('div.relier', {}, colonne(0), fils, colonne(1)))
    return zone
  },
  texte: (q) => q.consigne,
  solution: (q) => textePaires(q.paires),
  rappel: () => 'Tout est bien relié.',
}
