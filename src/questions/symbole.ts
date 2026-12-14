import { dessin } from '../dessins.ts'
import { h } from '../dom.ts'
import type { QuestionSymbole } from '../types.ts'
import { enGrand, enonce, listeDeChoix, type TypeQuestion } from './commun.ts'

export const symbole: TypeQuestion<QuestionSymbole> = {
  afficher(q, { repondre }) {
    const liste = listeDeChoix(
      q.choix.map((texte, i) => ({ texte, juste: i === q.reponse, contenu: dessin(texte) ?? enGrand(texte) })),
      repondre,
    )
    liste.classList.add('symboles')
    return h('div.question', {}, enonce(q.question), liste)
  },
  texte: (q) => q.question,
  solution: (q) => q.choix[q.reponse],
}
