import { dessin } from '../dessins.ts'
import { animer, h, riche } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import { melanger } from '../partie.ts'
import { sons } from '../sons.ts'
import { aDesLettres, queDesEmojis, sansAccolades } from '../texte.ts'
import type { QuestionMemory } from '../types.ts'
import { enonce, textePaires, type TypeQuestion } from './commun.ts'

/** Temps pour regarder deux cartes différentes avant qu'elles se retournent (ms) */
const REGARDER = 1200

interface Carte {
  paire: number
  boite: HTMLElement
  bouton: HTMLButtonElement
  visible: boolean
  montrer(visible: boolean): void
}

function creerCarte(texte: string, paire: number, numero: number, toucher: (carte: Carte) => void): Carte {
  const bouton = h<HTMLButtonElement>('button.carte', { type: 'button', onclick: () => toucher(carte) })
  const boite = h('div.case-carte', {}, bouton)
  const carte: Carte = {
    paire,
    boite,
    bouton,
    visible: false,
    // Le texte n'est dans la page que si la carte est visible : rien à deviner, rien à écouter avant.
    montrer(visible) {
      carte.visible = visible
      bouton.classList.toggle('visible', visible)
      bouton.setAttribute('aria-label', visible ? sansAccolades(texte) : `Carte ${numero}, cachée`)
      const contenu = visible ? [dessin(texte), h(queDesEmojis(texte) ? 'span.grand' : 'span', {}, ...riche(texte))] : [h('i', {}, '?')]
      bouton.replaceChildren(...contenu.filter((c) => c !== undefined))
      boite.replaceChildren(bouton, ...(visible && aDesLettres(texte) ? [boutonLire(texte)] : []))
    },
  }
  carte.montrer(false)
  return carte
}

export const memory: TypeQuestion<QuestionMemory> = {
  afficher(q, { repondre }) {
    let premiere: Carte | undefined
    let attente = false
    let rates = 0
    let restantes = q.paires.length

    function toucher(carte: Carte) {
      if (attente || carte.visible) return
      carte.montrer(true)
      animer(carte.bouton, 'tourne')
      if (!premiere) {
        premiere = carte
        return
      }
      const deux = [premiere, carte]
      premiere = undefined
      if (deux[0].paire === carte.paire) {
        for (const c of deux) c.bouton.classList.add('trouvee')
        if (--restantes > 0) return sons.range()
        for (const c of cartes) c.bouton.disabled = true
        return repondre(rates <= q.paires.length)
      }
      rates++
      attente = true
      setTimeout(() => {
        attente = false
        for (const c of deux) {
          c.montrer(false)
          animer(c.bouton, 'tourne')
        }
      }, REGARDER)
    }

    const cartes = melanger(q.paires.flatMap((paire, i) => paire.map((texte) => ({ texte, i })))).map(
      ({ texte, i }, n) => creerCarte(texte, i, n + 1, toucher),
    )
    return h('div.question.memory', {}, enonce(q.consigne), h('div.cartes-memory', {}, ...cartes.map((c) => c.boite)))
  },
  texte: (q) => q.consigne,
  solution: (q) => textePaires(q.paires),
  rappel: () => 'Toutes les paires sont trouvées.',
  // Même avec beaucoup d'essais, l'enfant a tout trouvé.
  toujoursFini: 'Tu as tout trouvé !',
}
