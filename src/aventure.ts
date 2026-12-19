/** Nombre de cases d'un chemin. La dernière porte le grand trésor. */
export const CASES = 30
/** Un coffre toutes les 10 cases */
export const ENTRE_COFFRES = 10

/** Nombre de bonnes réponses pour avancer d'une case */
export const REPONSES_PAR_CASE = 4

/** Cases gagnées pendant une partie, si `total` bonnes réponses ont été données en tout, dont `partie` dans celle-ci. */
export const casesGagnees = (total: number, partie: number) =>
  Math.floor(total / REPONSES_PAR_CASE) - Math.floor(Math.max(0, total - partie) / REPONSES_PAR_CASE)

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
  /** Un dragon légendaire doré, qu'on ne trouve que là */
  legendaire: boolean
  /** Le trésor de la dernière case, qui ouvre un nouveau chemin */
  grand: boolean
}

/** Bonbons d'un petit coffre : au hasard, de 10 à 20 */
export const BONBONS_COFFRE = { min: 10, max: 20 }

/** Ce que le dragon trouve en arrivant sur cette case. */
export function tresorDe(pas: number, hasard = Math.random): Tresor | undefined {
  if (pas > 0 && pas % CASES === 0) return { bonbons: 25, stickers: 1, legendaire: true, grand: true }
  if (pas > 0 && pas % ENTRE_COFFRES === 0) {
    const { min, max } = BONBONS_COFFRE
    return { bonbons: min + Math.floor(hasard() * (max - min + 1)), stickers: 0, legendaire: false, grand: false }
  }
  return undefined
}

export const avantCoffre = (pas: number) => ENTRE_COFFRES - (pas % ENTRE_COFFRES)

/** Ce qu'il manque pour avancer, après `reste` bonnes réponses. */
export function prochaineCase(reste: number) {
  const n = REPONSES_PAR_CASE - reste
  return `Plus que ${n} bonne${n > 1 ? 's' : ''} réponse${n > 1 ? 's' : ''} !`
}
