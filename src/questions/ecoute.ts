import { h } from '../dom.ts'
import { icone } from '../icones.ts'
import { lire, peutLire } from '../parole.ts'
import { estMuet } from '../stockage.ts'
import { aDesLettres } from '../texte.ts'
import type { QuestionEcoute } from '../types.ts'
import { enGrand, listeDeChoix, type TypeQuestion } from './commun.ts'

export const ecoute: TypeQuestion<QuestionEcoute> = {
  afficher(q, { repondre }) {
    const liste = listeDeChoix(
      q.choix.map((texte, i) => ({ texte, juste: i === q.reponse, contenu: enGrand(texte) })),
      repondre,
      // Un 🔊 sur un choix donnerait la réponse.
      { lire: false },
    )
    if (!q.choix.some(aDesLettres)) liste.classList.add('symboles')
    // La seule lecture automatique du jeu. Le bouton muet la coupe ; le gros bouton marche toujours.
    if (!estMuet()) lire(q.dire)
    return h(
      'div.question.ecoute',
      {},
      h('div.enonce', {}, h('h1', {}, 'Écoute et touche !')),
      h(
        'button.lire.geant',
        { type: 'button', 'aria-label': 'Écouter encore', onclick: () => lire(q.dire) },
        icone('parler'),
      ),
      liste,
    )
  },
  disponible: peutLire,
  texte: (q) => `Écoute et touche : ${q.dire}`,
  solution: (q) => q.choix[q.reponse],
}
