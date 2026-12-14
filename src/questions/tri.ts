import { dessin } from '../dessins.ts'
import { animer, h, riche } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import { melanger } from '../partie.ts'
import { sons } from '../sons.ts'
import { majuscule } from '../texte.ts'
import type { ElementTri, QuestionTri } from '../types.ts'
import { enonce, type TypeQuestion } from './commun.ts'
import { glissable } from './glisser.ts'

/** Nombre d'images montrées à la fois : tout tient sur un petit écran, sans défiler */
const VISIBLES = 3

export const tri: TypeQuestion<QuestionTri> = {
  afficher(q, { sujet, repondre }) {
    const ratees = new Set<ElementTri>()
    let restants = q.elements.length
    let choisi: { element: ElementTri; tuile: HTMLElement } | undefined

    const quoi = q.elements.some((e) => dessin(e.label)) ? 'une image' : 'un mot'
    const aide = h('p.aide-tri', { 'aria-live': 'polite' }, `Touche ${quoi}, puis sa maison.`)

    const maisons = new Map(
      q.cases.map((id) => {
        const groupe = sujet.groupes.find((g) => g.id === id)
        const nom = groupe?.nom ?? majuscule(id)
        const rangees = h('span.rangees')
        const maison = h(
          'button.maison',
          {
            type: 'button',
            'data-case': id,
            style: `--g: ${groupe?.couleur ?? '#8a7fb0'}`,
            onclick: () => (choisi ? poser(id) : undefined),
          },
          h('span.murs', {}, nom, rangees),
        )
        return [id, { maison, rangees }] as const
      }),
    )

    function choisir(element: ElementTri, tuile: HTMLElement) {
      choisi?.tuile.classList.remove('choisie')
      choisi = { element, tuile }
      tuile.classList.add('choisie')
    }

    function poser(id: string) {
      const { element, tuile } = choisi!
      const cible = maisons.get(element.case)!
      if (id !== element.case) {
        ratees.add(element)
        sons.erreur()
        aide.textContent = 'Presque ! Regarde la maison qui brille.'
        animer(cible.maison, 'brille')
        return
      }
      sons.range()
      cible.rangees.append(dessin(element.label) ?? h('span', {}, ...riche(element.label)))
      choisi = undefined
      const suivant = attente.shift()
      // La place vide reste là, pour que les autres images ne bougent pas.
      tuile.parentElement!.replaceWith(suivant ? creerTuile(suivant) : h('div'))
      aide.textContent = 'Oui ! Et la suite ?'
      if (--restants > 0) return
      tuiles.hidden = true
      aide.hidden = true
      // Si la question revient, on ne repose que les images mal rangées.
      repondre(ratees.size === 0, ratees.size ? { ...q, elements: [...ratees] } : undefined)
    }

    function creerTuile(element: ElementTri) {
      const image = dessin(element.label)
      const tuile = h(
        image ? 'button.tuile' : 'button.tuile.mot',
        { type: 'button' },
        image,
        h('span', {}, ...riche(element.label)),
      )
      const prendre = () => choisir(element, tuile)
      glissable(tuile, {
        toucher: prendre,
        debut: prendre,
        lacher(sous) {
          const id = sous('.maison')?.dataset.case
          if (id) poser(id)
        },
      })
      return h('div.case-tuile', {}, tuile, boutonLire(element.label))
    }

    const attente = melanger(q.elements)
    const tuiles = h('div.tuiles', {}, ...attente.splice(0, VISIBLES).map(creerTuile))
    return h(
      'div.question.tri',
      {},
      enonce(q.consigne),
      h('div.maisons', {}, ...[...maisons.values()].map((m) => m.maison)),
      aide,
      tuiles,
    )
  },
  texte: (q) => q.consigne,
  solution: (q, sujet) =>
    q.cases
      .map((id) => {
        const nom = sujet.groupes.find((g) => g.id === id)?.nom ?? id
        return `${nom} : ${q.elements.filter((e) => e.case === id).map((e) => e.label).join(', ')}`
      })
      .join(' · '),
  rappel: () => 'Tout est bien rangé.',
}
