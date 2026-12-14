import { h, riche } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import { melangerAutrement } from '../partie.ts'
import { sons } from '../sons.ts'
import { aDesLettres } from '../texte.ts'
import type { QuestionOrdre } from '../types.ts'
import { enonce, plusTard, type TypeQuestion } from './commun.ts'
import { glissable } from './glisser.ts'

interface Etiquette {
  texte: string
  bouton: HTMLButtonElement
  /** Le bouton et son 🔊 */
  boite: HTMLElement
  /** Sa place en bas, qui reste vide quand l'étiquette est en haut */
  place: HTMLElement
}

export const ordre: TypeQuestion<QuestionOrdre> = {
  afficher(q, { repondre }) {
    let fini = false
    const rangees: (Etiquette | undefined)[] = q.elements.map(() => undefined)
    const cases = q.elements.map((_, i) => h('div.place', { 'data-case': i }))

    function montrer() {
      for (const e of etiquettes) if (!rangees.includes(e) && e.boite.parentElement !== e.place) e.place.append(e.boite)
      rangees.forEach((e, i) => e && e.boite.parentElement !== cases[i] && cases[i].append(e.boite))
    }

    /** Pose l'étiquette dans une case. Celle qui y était prend sa place d'avant, ou redescend. */
    function poser(e: Etiquette, i: number) {
      const avant = rangees.indexOf(e)
      if (avant >= 0) rangees[avant] = rangees[i]
      rangees[i] = e
      montrer()
      if (!rangees.every(Boolean)) return
      fini = true
      plusTard(zone, 450, verifier)
    }

    function redescendre(e: Etiquette) {
      rangees[rangees.indexOf(e)] = undefined
      montrer()
    }

    function verifier() {
      aide.hidden = reserve.hidden = true
      const mauvaises = rangees.filter((e, i) => e!.texte !== q.elements[i])
      for (const e of etiquettes) {
        e.bouton.disabled = true
        e.bouton.classList.add(mauvaises.includes(e) ? 'tremble' : 'bonne')
      }
      if (!mauvaises.length) return repondre(true)
      plusTard(zone, 900, () => {
        for (const e of etiquettes) {
          rangees[q.elements.indexOf(e.texte)] = e
          e.bouton.classList.remove('tremble')
          e.bouton.classList.add('bonne')
        }
        montrer()
        repondre(false)
      })
    }

    function creer(texte: string): Etiquette {
      const bouton = h<HTMLButtonElement>('button.etiquette', { type: 'button' }, ...riche(texte))
      const boite = h('div.case-tuile', {}, bouton, aDesLettres(texte) && boutonLire(texte))
      const e: Etiquette = { texte, bouton, boite, place: h('div.place', {}, boite) }
      glissable(bouton, {
        toucher() {
          if (fini) return
          if (rangees.includes(e)) redescendre(e)
          else poser(e, rangees.indexOf(undefined))
        },
        lacher(sous) {
          if (fini) return
          sons.tap()
          const cible = sous('[data-case]')
          if (cible) poser(e, Number(cible.dataset.case))
          else if (rangees.includes(e)) redescendre(e)
        },
      })
      return e
    }

    const etiquettes = melangerAutrement(q.elements).map(creer)
    const colonnes = `--n: ${q.elements.length}`
    const aide = h('p.aide-tri', {}, 'Touche dans le bon ordre.')
    const reserve = h('div.reserve', { style: colonnes }, ...etiquettes.map((e) => e.place))
    const zone = h(
      'div.question.ordre',
      {},
      enonce(q.consigne),
      h('div.cases-ordre', { style: colonnes }, ...cases.map((c, i) => h('div.case-ordre', {}, h('b', {}, String(i + 1)), c))),
      aide,
      reserve,
    )
    if (q.elements.some(aDesLettres)) zone.classList.add('avec-lire')
    return zone
  },
  texte: (q) => q.consigne,
  solution: (q) => q.elements.join(', '),
  rappel: (q) => `Le bon ordre : ${q.elements.join(', ')}.`,
}
