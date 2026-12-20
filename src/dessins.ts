import { h } from './dom.ts'
import type { Sticker } from './types.ts'

const ARTICLES = new Set(['le', 'la', 'les', 'l', 'un', 'une', 'des', 'd'])

/**
 * Trouve le dessin d'un mot dans public/dessins/ : « l'église » donne eglise.svg.
 * À défaut, on essaie le premier mot : « croissant et étoile » donne croissant.svg.
 */
export function nomDuDessin(texte: string, disponibles: readonly string[]): string | undefined {
  const mots = texte
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae')
    .split(/[^a-z0-9]+/)
    .filter((mot) => mot && !ARTICLES.has(mot))
  return [mots.join('-'), mots[0]].find((nom) => disponibles.includes(nom))
}

export function dessin(texte: string): HTMLElement | undefined {
  const nom = nomDuDessin(texte, __DESSINS__)
  if (!nom) return undefined
  return h('img.dessin', { src: `${import.meta.env.BASE_URL}dessins/${nom}.svg`, alt: '', draggable: 'false' })
}

/** L'image d'un sticker : une case du tableau périodique, son emoji, ou le dessin qui porte son id. */
export function imageSticker(s: Sticker) {
  if (s.element) {
    const { numero, symbole, couleur } = s.element
    return h(
      'div.element',
      { 'aria-hidden': 'true', style: `--c: ${couleur}` },
      h('small', {}, String(numero)),
      h('b', {}, symbole),
      h('i', {}, s.emoji),
    )
  }
  return h('span', { 'aria-hidden': 'true' }, s.emoji ?? dessin(s.id))
}
