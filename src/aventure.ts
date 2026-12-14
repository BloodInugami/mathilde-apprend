/** Nombre de cases d'un chemin. La dernière porte le grand trésor. */
export const CASES = 30
/** Un coffre toutes les 10 cases */
export const ENTRE_COFFRES = 10

export const DECORS = ['jungle', 'temple', 'riviere'] as const
export type NomDecor = (typeof DECORS)[number]

/** `pas` compte toutes les cases depuis le tout début, d'un chemin à l'autre. */
export const niveauDe = (pas: number) => Math.floor(pas / CASES) + 1
/** De 0 (départ) à 29. Arriver à 30, c'est être au départ du chemin suivant. */
export const caseDe = (pas: number) => pas % CASES
export const decorDe = (niveau: number): NomDecor => DECORS[(niveau - 1) % DECORS.length]

export interface Tresor {
  bonbons: number
  stickers: number
  /** Le trésor de la dernière case, qui ouvre un nouveau chemin */
  grand: boolean
}

/** Ce que le dragon trouve en arrivant sur cette case. */
export function tresorDe(pas: number): Tresor | undefined {
  if (pas > 0 && pas % CASES === 0) return { bonbons: 10, stickers: 1, grand: true }
  if (pas > 0 && pas % ENTRE_COFFRES === 0) return { bonbons: 1, stickers: 0, grand: false }
  return undefined
}

export const avantCoffre = (pas: number) => ENTRE_COFFRES - (pas % ENTRE_COFFRES)
