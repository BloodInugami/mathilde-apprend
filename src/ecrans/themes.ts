import { h } from '../dom.ts'
import { rentrer } from '../navigation.ts'
import { choisirSujet, partieEnCours } from '../stockage.ts'
import type { Sujet } from '../types.ts'

/** Choix du thème de révision : un gros bouton par fichier de public/sujets/. */
export function ecranThemes(sujets: Sujet[], actuel: Sujet) {
  return h(
    'div.sujets',
    {},
    h('h1', {}, 'Choisis un thème'),
    ...sujets.map((s) =>
      h(
        'button.sujet',
        {
          type: 'button',
          'aria-pressed': String(s === actuel),
          onclick: () => {
            choisirSujet(s.id)
            rentrer()
          },
        },
        h('span', { 'aria-hidden': 'true' }, s.emoji ?? '📚'),
        h('div', {}, s.theme, partieEnCours(s.id) && h('small', {}, 'Partie commencée')),
      ),
    ),
  )
}
