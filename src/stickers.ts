import liste from './stickers.json'
import type { Sticker } from './types.ts'

/** Tous les stickers de l'album, communs à tous les sujets. */
export const TOUS_LES_STICKERS: readonly Sticker[] = liste

/** Ceux que l'enfant choisit après une partie ou dans un trésor. */
export const STICKERS = TOUS_LES_STICKERS.filter((s) => !s.legendaire)

/** Les dragons dorés : un dans chaque grand trésor, et nulle part ailleurs. */
export const LEGENDAIRES = TOUS_LES_STICKERS.filter((s) => s.legendaire)
