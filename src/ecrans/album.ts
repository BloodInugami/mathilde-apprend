import { h } from '../dom.ts'
import { estModeTest, stickersGagnes } from '../stockage.ts'
import type { Sticker, Sujet } from '../types.ts'

/** Les stickers de tous les sujets, sans doublon. */
function tousLesStickers(sujets: Sujet[]): Sticker[] {
  return [...new Map(sujets.flatMap((s) => s.recompenses.stickers).map((s) => [s.id, s])).values()]
}

export function ecranAlbum(sujets: Sujet[]) {
  const stickers = tousLesStickers(sujets)
  const gagnes = new Set(estModeTest() ? stickers.map((s) => s.id) : stickersGagnes())
  const nombre = stickers.filter((s) => gagnes.has(s.id)).length
  return h(
    'div.album',
    {},
    h('h1', {}, 'Mon album'),
    h('p', {}, `${nombre} sur ${stickers.length}`),
    h(
      'ul.stickers',
      {},
      ...stickers.map((s) =>
        gagnes.has(s.id)
          ? h('li.sticker', {}, h('span', { 'aria-hidden': 'true' }, s.emoji), s.nom)
          : h(
              'li.sticker.mystere',
              { 'aria-label': 'Sticker à gagner' },
              h('span', { 'aria-hidden': 'true' }, s.emoji),
              '?',
            ),
      ),
    ),
  )
}
