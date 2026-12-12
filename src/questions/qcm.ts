import { h } from '../dom.ts'
import type { QuestionQcm } from '../types.ts'
import { enonce, listeDeChoix, type TypeQuestion } from './commun.ts'

export const qcm: TypeQuestion<QuestionQcm> = {
  afficher: (q, { repondre }) =>
    h(
      'div.question',
      {},
      enonce(q.question),
      listeDeChoix(
        q.choix.map((texte, i) => ({ texte, juste: i === q.reponse })),
        repondre,
      ),
    ),
  texte: (q) => q.question,
  solution: (q) => q.choix[q.reponse],
}
