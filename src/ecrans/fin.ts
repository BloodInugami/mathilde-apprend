import { imageSticker } from '../dessins.ts'
import { h } from '../dom.ts'
import type { Partie } from '../partie.ts'
import type { Sticker } from '../types.ts'

interface Options {
  partie: Partie
  bonus: number
  /** Absent quand l'album est déjà complet */
  sticker?: Sticker
  rejouer(): void
  rentrer(): void
}

export function ecranFin({ partie, bonus, sticker, rejouer, rentrer }: Options) {
  return h(
    'div.fin',
    {},
    h('h1', {}, partie.parfaite ? 'Partie parfaite !' : 'Partie finie, bravo !'),
    h(
      'div.etoiles',
      { role: 'img', 'aria-label': `${partie.etoiles} étoiles sur 3` },
      ...[1, 2, 3].map((n) => h(n <= partie.etoiles ? 'span.pleine' : 'span', {}, '★')),
    ),
    h('p', {}, `${partie.premierCoup} sur ${partie.total} du premier coup`),
    bonus > 0 && h('p.bonus', {}, `+${bonus} 🍬 en cadeau`),
    sticker
      ? h(
          'div.gain',
          {},
          h('p', {}, 'Nouveau sticker !'),
          h('div.sticker', {}, imageSticker(sticker), sticker.nom),
        )
      : h('p.gain', {}, 'Ton album est complet !'),
    h('button.gros', { type: 'button', onclick: rejouer }, 'Rejouer'),
    h('button.gros.clair', { type: 'button', onclick: rentrer }, 'Accueil'),
  )
}
