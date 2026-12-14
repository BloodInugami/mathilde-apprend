import { h } from '../dom.ts'
import type { QuestionVraiFaux } from '../types.ts'
import { enonce, listeDeChoix, type TypeQuestion } from './commun.ts'

const contenu = (pouce: string, texte: string) =>
  h('span', {}, h('span.pouce', { 'aria-hidden': 'true' }, pouce), texte)

export const vrai_faux: TypeQuestion<QuestionVraiFaux> = {
  afficher(q, { repondre }) {
    const liste = listeDeChoix(
      [
        { texte: 'Vrai', juste: q.reponse, contenu: contenu('👍', 'Vrai') },
        { texte: 'Faux', juste: !q.reponse, contenu: contenu('👎', 'Faux') },
      ],
      repondre,
      { melange: false },
    )
    liste.classList.add('duo')
    return h('div.question', {}, enonce(q.question), liste)
  },
  texte: (q) => q.question,
  solution: (q) => (q.reponse ? 'Vrai' : 'Faux'),
}
