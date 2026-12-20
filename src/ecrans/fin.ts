import { CASES_PAR_QUIZ } from '../aventure.ts'
import { h } from '../dom.ts'
import { mascotte } from '../mascotte.ts'
import type { Partie } from '../partie.ts'
import { voirAventure } from './aventure.ts'
import { cadeauxPrets, choixStickers } from './cadeaux.ts'

interface Options {
  partie: Partie
  bonus: number
  rejouer(): void
  rentrer(): void
}

export function ecranFin({ partie, bonus, rejouer, rentrer }: Options) {
  const aChoisir = cadeauxPrets() > 0
  // Les boutons n'arrivent qu'une fois les stickers choisis.
  const boutons = h(
    'div.suite',
    { hidden: aChoisir },
    h('p.avance', {}, `Tiflamme a avancé de ${CASES_PAR_QUIZ} cases !`),
    h('button.gros', { type: 'button', onclick: voirAventure }, 'Voir mon aventure'),
    h(
      'div.deux-boutons',
      {},
      h('button.gros.clair', { type: 'button', onclick: rejouer }, 'Rejouer'),
      h('button.gros.clair', { type: 'button', onclick: rentrer }, 'Accueil'),
    ),
  )
  return h(
    'div.fin',
    {},
    mascotte('bravo'),
    h('h1', {}, partie.parfaite ? 'Partie parfaite !' : 'Partie finie, bravo !'),
    h(
      'div.etoiles',
      { role: 'img', 'aria-label': `${partie.etoiles} étoiles sur 3` },
      ...[1, 2, 3].map((n) => h(n <= partie.etoiles ? 'span.pleine' : 'span', {}, '★')),
    ),
    h('p', {}, `${partie.premierCoup} sur ${partie.total} du premier coup`),
    bonus > 0 && h('p.bonus', {}, `+${bonus} 🍬 en cadeau`),
    aChoisir
      ? choixStickers(() => {
          boutons.hidden = false
          boutons.scrollIntoView({ block: 'end' })
        })
      : h('p.gain', {}, 'Ton album est complet !'),
    boutons,
  )
}
