import { h } from '../dom.ts'
import { aller, rentrer } from '../navigation.ts'
import { choisirSujet, sujetChoisi } from '../stockage.ts'
import type { Sujet } from '../types.ts'
import { ecranAlbum } from './album.ts'
import { ecranFiches } from './fiches.ts'
import { ecranParent } from './parent.ts'
import { jouer } from './partie.ts'

export function ecranAccueil(sujets: Sujet[]) {
  const actuel = sujets.find((s) => s.id === sujetChoisi()) ?? sujets[0]
  return h(
    'div.accueil',
    {},
    h('h1.titre', {}, 'Mathilde', h('span', {}, 'apprend')),
    h(
      'div.sujets',
      { role: 'group', 'aria-label': 'Choix du sujet' },
      ...sujets.map((s) =>
        h(
          'button.sujet',
          {
            type: 'button',
            'aria-pressed': s === actuel ? 'true' : 'false',
            onclick: () => {
              choisirSujet(s.id)
              rentrer()
            },
          },
          h('span', { 'aria-hidden': 'true' }, s.emoji ?? '📚'),
          s.theme,
        ),
      ),
    ),
    h('button.jouer', { type: 'button', onclick: () => jouer(actuel) }, h('span', {}, 'Jouer')),
    h(
      'div.deux-boutons',
      {},
      actuel.groupes.length > 0 &&
        h('button.gros.clair', { type: 'button', onclick: () => aller(ecranFiches(actuel)) }, h('span', {}, '📖'), 'Je révise'),
      h('button.gros.clair', { type: 'button', onclick: () => aller(ecranAlbum(sujets)) }, h('span', {}, '⭐'), 'Mon album'),
    ),
    h(
      'button.engrenage',
      { type: 'button', 'aria-label': 'Espace parent', onclick: () => aller(ecranParent(sujets)) },
      '⚙️',
    ),
  )
}
