import { h } from '../dom.ts'
import { icone } from '../icones.ts'
import { mascotteAccueil } from '../mascotte.ts'
import { decor } from '../decor.ts'
import { aller, rentrer } from '../navigation.ts'
import { couverture, partieEnCours, reponsesDu, sujetChoisi } from '../stockage.ts'
import type { Sujet } from '../types.ts'
import { ecranAlbum } from './album.ts'
import { voirAventure } from './aventure.ts'
import { cadeauxPrets, ecranCadeaux } from './cadeaux.ts'
import { ecranFiches } from './fiches.ts'
import { ecranParent } from './parent.ts'
import { jouer } from './partie.ts'
import { ecranThemes } from './themes.ts'

const emojiDe = (s: Sujet) => s.emoji ?? '📚'

export function ecranAccueil(sujets: Sujet[]) {
  // Sans choix enregistré, on reste sur le sujet déjà joué : un nouveau sujet ne doit pas prendre sa place.
  const actuel =
    sujets.find((s) => s.id === sujetChoisi()) ?? sujets.find((s) => reponsesDu(s.id).length > 0) ?? sujets[0]
  const cadeaux = cadeauxPrets()
  const noel = couverture() === 'noel'
  return h(
    noel ? 'div.accueil.noel' : 'div.accueil',
    {},
    decor(noel),
    h('h1.titre', {}, 'Joue avec ', h('span', {}, 'Tiflamme\u00a0!')),
    h(
      'button.jouer',
      { type: 'button', onclick: () => jouer(actuel) },
      mascotteAccueil(noel),
      h('span.mot-jouer', {}, partieEnCours(actuel.id) ? 'Continuer' : 'Jouer'),
    ),
    // Avec un seul thème, il n'y a rien à choisir : son nom suffit.
    sujets.length === 1
      ? h('p.sujet-seul', {}, `${emojiDe(actuel)} ${actuel.theme}`)
      : h(
          'button.changer',
          { type: 'button', onclick: () => aller(ecranThemes(sujets, actuel)) },
          h('span', {}, `${emojiDe(actuel)} ${actuel.theme}`),
          h('strong', {}, 'Changer'),
        ),
    cadeaux > 0 &&
      h(
        'button.gros.clair',
        { type: 'button', onclick: () => aller(ecranCadeaux(rentrer)) },
        cadeaux > 1 ? `🎁 ${cadeaux} stickers à choisir !` : '🎁 Un sticker à choisir !',
      ),
    h('button.gros.clair.aller-aventure', { type: 'button', onclick: voirAventure }, icone('carte'), 'Mon aventure'),
    h(
      'div.deux-boutons',
      {},
      actuel.groupes.length > 0 &&
        h('button.gros.clair', { type: 'button', onclick: () => aller(ecranFiches(actuel)) }, icone('livre'), 'Je révise'),
      h('button.gros.clair', { type: 'button', onclick: () => aller(ecranAlbum()) }, icone('etoile'), 'Mon album'),
    ),
    h(
      'button.engrenage',
      { type: 'button', 'aria-label': 'Espace parent', onclick: () => aller(ecranParent(sujets)) },
      icone('reglages'),
    ),
  )
}
