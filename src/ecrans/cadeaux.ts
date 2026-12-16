import { imageSticker } from '../dessins.ts'
import { h } from '../dom.ts'
import { themesProposes, tirerSticker } from '../partie.ts'
import { sons } from '../sons.ts'
import { gagnerSticker, offrirStickers, prendreSticker, stickersAChoisir, stickersGagnes } from '../stockage.ts'
import { LEGENDAIRES, STICKERS } from '../stickers.ts'
import type { Sticker } from '../types.ts'
import { boutonTheme } from './album.ts'

/** Nombre de stickers que l'enfant peut choisir maintenant, sans dépasser ceux qui restent à gagner. */
export function cadeauxPrets() {
  return Math.min(stickersAChoisir(), manquants().length)
}

function manquants() {
  const gagnes = new Set(stickersGagnes())
  return STICKERS.filter((s) => !gagnes.has(s.id))
}

/** Offre des stickers à choisir. Jamais plus qu'il n'en manque, sinon un futur thème serait débloqué d'un coup. */
export function offrir(nombre: number) {
  offrirStickers(Math.max(0, Math.min(nombre, manquants().length - stickersAChoisir())))
}

/** Donne un dragon légendaire pas encore gagné (aucun si elle les a tous). */
export function gagnerLegendaire(): Sticker | undefined {
  const dragon = tirerSticker(LEGENDAIRES, stickersGagnes())
  if (dragon) gagnerSticker(dragon.id)
  return dragon
}

/** La carte d'un sticker gagné, dorée et brillante s'il est légendaire. */
export function carteSticker(s: Sticker, tag = 'div') {
  return h(
    `${tag}.sticker${s.legendaire ? '.legendaire' : ''}`,
    {},
    imageSticker(s),
    s.nom,
    s.origine && h('small.origine', {}, `Dragon ${s.origine}`),
  )
}

/** L'enfant choisit entre deux thèmes et reçoit un sticker surprise de ce thème, autant de fois qu'il a de cadeaux. */
export function choixStickers(fini: () => void) {
  const zone = h('div.gain', { 'aria-live': 'polite' })
  const cartes = h('div.cartes')

  function choisir() {
    const nombre = cadeauxPrets()
    const themes = themesProposes(manquants(), stickersGagnes().length)
    zone.replaceChildren(
      h('p', {}, nombre > 1 ? `🎁 Choisis tes ${nombre} stickers !` : '🎁 Choisis ton sticker !'),
      h(
        'div.deux-themes',
        {},
        ...themes.map((theme) => boutonTheme(theme, () => prendre(theme))),
      ),
    )
  }

  function prendre(theme: string) {
    const sticker = tirerSticker(STICKERS.filter((s) => s.theme === theme), stickersGagnes())
    if (!sticker) return
    prendreSticker(sticker.id)
    sons.sticker()
    cartes.append(carteSticker(sticker))
    const encore = cadeauxPrets() > 0
    zone.replaceChildren(
      h('p', {}, cartes.children.length > 1 ? 'Nouveaux stickers !' : 'Nouveau sticker !'),
      cartes,
      ...(encore ? [h('button.gros', { type: 'button', onclick: choisir }, '🎁 Encore un !')] : []),
    )
    if (!encore) fini()
  }

  choisir()
  return zone
}

/** Écran pour prendre les stickers laissés de côté (jeu fermé avant d'avoir choisi). */
export function ecranCadeaux(rentrer: () => void) {
  const retour = h('button.gros', { type: 'button', hidden: true, onclick: rentrer }, 'Accueil')
  return h('div.fin', {}, choixStickers(() => (retour.hidden = false)), retour)
}
