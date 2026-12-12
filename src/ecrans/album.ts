import { imageSticker } from '../dessins.ts'
import { h } from '../dom.ts'
import { estModeTest, stickersGagnes } from '../stockage.ts'
import type { Sticker, Sujet } from '../types.ts'

/** Les stickers de tous les sujets, sans doublon. */
export function tousLesStickers(sujets: Sujet[]): Sticker[] {
  return [...new Map(sujets.flatMap((s) => s.recompenses.stickers).map((s) => [s.id, s])).values()]
}

export function ecranAlbum(sujets: Sujet[]) {
  const stickers = tousLesStickers(sujets)
  const gagnes = new Set(estModeTest() ? stickers.map((s) => s.id) : stickersGagnes())
  const compter = (liste: Sticker[]) => `${liste.filter((s) => gagnes.has(s.id)).length} sur ${liste.length}`
  const duTheme = (theme: string) => stickers.filter((s) => s.theme === theme)

  const themes = [...new Set(stickers.map((s) => s.theme))]
  const grille = h('ul.stickers')
  const onglets = themes.map((theme) =>
    h(
      'button.onglet',
      { type: 'button', onclick: () => ouvrir(theme) },
      theme,
      h('span', {}, compter(duTheme(theme))),
    ),
  )

  function ouvrir(theme: string) {
    onglets.forEach((onglet, i) => onglet.setAttribute('aria-pressed', String(themes[i] === theme)))
    grille.replaceChildren(
      ...duTheme(theme).map((s) =>
        gagnes.has(s.id)
          ? h('li.sticker', {}, imageSticker(s), s.nom)
          : h('li.sticker.mystere', { 'aria-label': 'Sticker à gagner' }, imageSticker(s), '?'),
      ),
    )
  }

  if (themes.length) ouvrir(themes[0])
  return h(
    'div.album',
    {},
    h('h1', {}, 'Mon album'),
    h('p', {}, compter(stickers)),
    h('div.onglets', {}, ...onglets),
    grille,
  )
}
