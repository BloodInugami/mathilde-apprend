import { h } from '../dom.ts'
import { aller, rentrer } from '../navigation.ts'
import { choisirSujet, partieEnCours, sujetChoisi } from '../stockage.ts'
import type { Sujet } from '../types.ts'
import { ecranAlbum, tousLesStickers } from './album.ts'
import { cadeauxPrets, ecranCadeaux } from './cadeaux.ts'
import { ecranFiches } from './fiches.ts'
import { ecranParent } from './parent.ts'
import { jouer } from './partie.ts'

export function ecranAccueil(sujets: Sujet[]) {
  const actuel = sujets.find((s) => s.id === sujetChoisi()) ?? sujets[0]
  const stickers = tousLesStickers(sujets)
  const cadeaux = cadeauxPrets(stickers)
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
    h('button.jouer', { type: 'button', onclick: () => jouer(actuel) }, h('span', {}, partieEnCours(actuel.id) ? 'Continuer' : 'Jouer')),
    cadeaux > 0 &&
      h(
        'button.gros.clair',
        { type: 'button', onclick: () => aller(ecranCadeaux(stickers, rentrer)) },
        cadeaux > 1 ? `🎁 ${cadeaux} stickers à choisir !` : '🎁 Un sticker à choisir !',
      ),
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
