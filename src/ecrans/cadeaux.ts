import { imageSticker } from '../dessins.ts'
import { h } from '../dom.ts'
import { tirerSticker } from '../partie.ts'
import { sons } from '../sons.ts'
import { offrirStickers, prendreSticker, stickersAChoisir, stickersGagnes } from '../stockage.ts'
import type { Sticker } from '../types.ts'

/** Nombre de stickers que l'enfant peut choisir maintenant, sans dépasser ceux qui restent à gagner. */
export function cadeauxPrets(stickers: Sticker[]) {
  return Math.min(stickersAChoisir(), manquants(stickers).length)
}

function manquants(stickers: Sticker[]) {
  const gagnes = new Set(stickersGagnes())
  return stickers.filter((s) => !gagnes.has(s.id))
}

/** Offre des stickers à choisir. Jamais plus qu'il n'en manque, sinon un futur thème serait débloqué d'un coup. */
export function offrir(stickers: Sticker[], nombre: number) {
  offrirStickers(Math.max(0, Math.min(nombre, manquants(stickers).length - stickersAChoisir())))
}

/** L'enfant choisit un thème et reçoit un sticker surprise de ce thème, autant de fois qu'il a de cadeaux. */
export function choixStickers(stickers: Sticker[], fini: () => void) {
  const zone = h('div.gain', { 'aria-live': 'polite' })
  const cartes = h('div.cartes')

  function choisir() {
    const nombre = cadeauxPrets(stickers)
    const restants = manquants(stickers)
    const themes = [...new Set(restants.map((s) => s.theme))]
    zone.replaceChildren(
      h('p', {}, nombre > 1 ? `🎁 Choisis tes ${nombre} stickers !` : '🎁 Choisis ton sticker !'),
      h(
        'div.onglets',
        {},
        ...themes.map((theme) => h('button.onglet', { type: 'button', onclick: () => prendre(theme) }, theme)),
      ),
    )
  }

  function prendre(theme: string) {
    const sticker = tirerSticker(stickers.filter((s) => s.theme === theme), stickersGagnes())
    if (!sticker) return
    prendreSticker(sticker.id)
    sons.sticker()
    cartes.append(h('div.sticker', {}, imageSticker(sticker), sticker.nom))
    const encore = cadeauxPrets(stickers) > 0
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
export function ecranCadeaux(stickers: Sticker[], rentrer: () => void) {
  const retour = h('button.gros', { type: 'button', hidden: true, onclick: rentrer }, 'Accueil')
  return h('div.fin', {}, choixStickers(stickers, () => (retour.hidden = false)), retour)
}
