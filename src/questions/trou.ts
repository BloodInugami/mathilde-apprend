import { h, riche } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import { completer } from '../texte.ts'
import type { QuestionTrou } from '../types.ts'
import { listeDeChoix, type TypeQuestion } from './commun.ts'

const complete = (q: QuestionTrou) => completer(q.phrase, q.choix[q.reponse])

export const trou: TypeQuestion<QuestionTrou> = {
  afficher(q, { repondre }) {
    const vide = h('span.trou', { role: 'img', 'aria-label': 'mot à trouver' }, ' ')
    const liste = listeDeChoix(
      q.choix.map((texte, i) => ({ texte, juste: i === q.reponse })),
      (juste) => {
        vide.replaceWith(h('span.trou.rempli', {}, ...riche(q.choix[q.reponse])))
        repondre(juste)
      },
    )
    liste.classList.add('etiquettes')
    return h(
      'div.question',
      {},
      h('div.enonce', {}, h('h1', {}, ...riche(q.phrase, vide)), boutonLire(q.phrase)),
      liste,
    )
  },
  texte: (q) => q.phrase,
  solution: (q) => q.choix[q.reponse],
  rappel: complete,
}
