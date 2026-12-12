import { h } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import type { QuestionTrou } from '../types.ts'
import { listeDeChoix, type TypeQuestion } from './commun.ts'

const complete = (q: QuestionTrou) => q.phrase.replace(/_{2,}/, q.choix[q.reponse])

export const trou: TypeQuestion<QuestionTrou> = {
  afficher(q, { repondre }) {
    const [avant, apres = ''] = q.phrase.split(/_{2,}/)
    const vide = h('span.trou', { role: 'img', 'aria-label': 'mot à trouver' }, ' ')
    const liste = listeDeChoix(
      q.choix.map((texte, i) => ({ texte, juste: i === q.reponse })),
      (juste) => {
        vide.replaceWith(h('span.trou.rempli', {}, q.choix[q.reponse]))
        repondre(juste)
      },
    )
    liste.classList.add('etiquettes')
    return h(
      'div.question',
      {},
      h('div.enonce', {}, h('h1', {}, avant, vide, apres), boutonLire(q.phrase)),
      liste,
    )
  },
  texte: (q) => q.phrase,
  solution: (q) => q.choix[q.reponse],
  rappel: complete,
}
