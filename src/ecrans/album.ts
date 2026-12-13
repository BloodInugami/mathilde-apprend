import { imageSticker } from '../dessins.ts'
import { h } from '../dom.ts'
import { estModeTest, stickersGagnes } from '../stockage.ts'
import { STICKERS } from '../stickers.ts'
import type { Sticker } from '../types.ts'

/** « 🐾 Animaux » : l'emoji en grand, le nom dessous. */
export function boutonTheme(theme: string, onclick: () => void, detail?: string) {
  const [emoji, ...nom] = theme.split(' ')
  return h(
    'button.onglet',
    { type: 'button', onclick },
    h('span.emoji-theme', { 'aria-hidden': 'true' }, emoji),
    nom.join(' '),
    detail && h('span.compte', {}, detail),
  )
}

export function ecranAlbum() {
  const gagnes = new Set(estModeTest() ? STICKERS.map((s) => s.id) : stickersGagnes())
  const compter = (liste: readonly Sticker[]) => `${liste.filter((s) => gagnes.has(s.id)).length} sur ${liste.length}`
  const duTheme = (theme: string) => STICKERS.filter((s) => s.theme === theme)

  const themes = [...new Set(STICKERS.map((s) => s.theme))]
  const grille = h('ul.stickers')
  const onglets = themes.map((theme) => boutonTheme(theme, () => ouvrir(theme), compter(duTheme(theme))))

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
    h('p', {}, compter(STICKERS)),
    h('div.onglets', {}, ...onglets),
    grille,
  )
}
