import { animer, h } from '../dom.ts'
import { aller, rentrer } from '../navigation.ts'
import { CODE_PARENT } from '../reglages.ts'
import { changerModeTest, estModeTest, reinitialiser } from '../stockage.ts'
import type { Sujet } from '../types.ts'
import { ecranProgres } from './progres.ts'

/** Pavé numérique, puis menu si le code est bon. */
export function ecranParent(sujets: Sujet[]) {
  let saisi = ''
  const points = h('div.code', { role: 'status' })

  function maj() {
    points.setAttribute('aria-label', `${saisi.length} chiffres sur ${CODE_PARENT.length}`)
    points.replaceChildren(...[...CODE_PARENT].map((_, i) => h(i < saisi.length ? 'i.plein' : 'i')))
  }

  function taper(chiffre: string) {
    saisi += chiffre
    maj()
    if (saisi.length < CODE_PARENT.length) return
    if (saisi === CODE_PARENT) return aller(menuParent(sujets))
    saisi = ''
    animer(points, 'secoue')
    setTimeout(maj, 350)
  }

  const touche = (c: string) => h('button', { type: 'button', onclick: () => taper(c) }, c)
  maj()
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Espace parent'),
    h('p', {}, 'Tape le code à 4 chiffres.'),
    points,
    h(
      'div.pave',
      {},
      ...[...'123456789'].map(touche),
      h('span'),
      touche('0'),
      h(
        'button',
        {
          type: 'button',
          'aria-label': 'Effacer',
          onclick: () => {
            saisi = saisi.slice(0, -1)
            maj()
          },
        },
        '⌫',
      ),
    ),
  )
}

function menuParent(sujets: Sujet[]): HTMLElement {
  const test = estModeTest()
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Espace parent'),
    h('button.gros', { type: 'button', onclick: () => aller(ecranProgres(sujets)) }, 'Ses progrès'),
    h('p.aide', {}, 'Les résultats par sujet et les questions à revoir.'),
    h(
      'button.gros.clair',
      {
        type: 'button',
        onclick: () => {
          changerModeTest(!test)
          rentrer()
        },
      },
      test ? 'Quitter le mode test' : 'Mode test',
    ),
    h(
      'p.aide',
      {},
      test
        ? 'Tu es en mode test. La vraie progression est intacte.'
        : 'Tout est débloqué et une partie pose toutes les questions, dans l’ordre. La vraie progression ne bouge pas.',
    ),
    h(
      'button.gros.clair',
      { type: 'button', onclick: () => aller(confirmation(sujets)) },
      'Réinitialiser la progression',
    ),
    h('p.aide', {}, 'Remet à zéro les bonbons, les stickers et les réponses.'),
  )
}

function confirmation(sujets: Sujet[]) {
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Tu es sûr ?'),
    h(
      'p',
      {},
      estModeTest()
        ? 'Seule la progression du mode test sera effacée.'
        : 'Les bonbons, les stickers et toutes les réponses seront effacés. On ne peut pas revenir en arrière.',
    ),
    h(
      'button.gros.danger',
      {
        type: 'button',
        onclick: () => {
          reinitialiser()
          rentrer()
        },
      },
      'Oui, tout effacer',
    ),
    h('button.gros.clair', { type: 'button', onclick: () => aller(menuParent(sujets)) }, 'Non, annuler'),
  )
}
