import { dessin } from '../dessins.ts'
import { h } from '../dom.ts'
import { aDesLettres } from '../texte.ts'
import type { QuestionSymbole } from '../types.ts'
import { enonce, listeDeChoix, type TypeQuestion } from './commun.ts'

/** Un choix sans aucune lettre est un emoji : on l'affiche en grand. */
const emoji = (texte: string) => (aDesLettres(texte) ? undefined : h('span.emoji', {}, texte))

export const symbole: TypeQuestion<QuestionSymbole> = {
  afficher(q, { repondre }) {
    const liste = listeDeChoix(
      q.choix.map((texte, i) => ({ texte, juste: i === q.reponse, contenu: dessin(texte) ?? emoji(texte) })),
      repondre,
    )
    liste.classList.add('symboles')
    return h('div.question', {}, enonce(q.question), liste)
  },
  texte: (q) => q.question,
  solution: (q) => q.choix[q.reponse],
}
