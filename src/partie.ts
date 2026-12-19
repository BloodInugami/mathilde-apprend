import { ESSAIS_MAX } from './reglages.ts'
import type { Question, Reponse, Sticker } from './types.ts'

export function melanger<T>(liste: readonly T[], hasard = Math.random): T[] {
  const copie = [...liste]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1))
    ;[copie[i], copie[j]] = [copie[j], copie[i]]
  }
  return copie
}

/** Mélange sans jamais retomber sur l'ordre de départ. */
export function melangerAutrement<T>(liste: readonly T[], hasard = Math.random): T[] {
  const copie = melanger(liste, hasard)
  return copie.every((x, i) => x === liste[i]) ? [...copie.slice(1), copie[0]] : copie
}

/** Tire les questions d'une partie, en favorisant les jamais vues et les dernières ratées. */
export function choisirQuestions(
  questions: readonly Question[],
  nombre: number,
  reponses: readonly Reponse[],
  hasard = Math.random,
): Question[] {
  const derniere = new Map(reponses.map((r) => [r.q, r.ok]))
  const poids = (q: Question) => hasard() + (derniere.has(q.id) ? (derniere.get(q.id) ? 0 : 0.7) : 0.5)
  const tirage = questions
    .map((q) => ({ q, p: poids(q) }))
    .sort((a, b) => b.p - a.p)
    .slice(0, nombre)
    .map((x) => x.q)
  return melanger(tirage, hasard)
}

/**
 * Deux thèmes à proposer, parmi ceux qui ont encore des stickers à gagner.
 * Jamais celui où l'enfant a déjà le plus de stickers, sauf s'il n'y a pas assez d'autres thèmes
 * (tous à égalité, ou un seul autre thème pas fini).
 * La graine (le nombre de stickers gagnés) garde les mêmes si on quitte l'écran et qu'on revient.
 */
export function themesProposes(stickers: readonly Sticker[], gagnes: readonly string[]): string[] {
  let n = gagnes.length + 1
  const hasard = () => (n = (n * 48271) % 2147483647) / 2147483647
  hasard()
  const deja = new Set(gagnes)
  const pasFinis = melanger([...new Set(stickers.filter((s) => !deja.has(s.id)).map((s) => s.theme))], hasard)
  const compte = (theme: string) => stickers.filter((s) => s.theme === theme && deja.has(s.id)).length
  const plus = Math.max(...pasFinis.map(compte))
  return [...pasFinis.filter((t) => compte(t) < plus), ...pasFinis.filter((t) => compte(t) === plus)].slice(0, 2)
}

/** Un sticker au hasard parmi ceux pas encore gagnés, ou rien si l'album est complet. */
export function tirerSticker(
  stickers: readonly Sticker[],
  gagnes: readonly string[],
  hasard = Math.random,
): Sticker | undefined {
  const restants = stickers.filter((s) => !gagnes.includes(s.id))
  return restants[Math.floor(hasard() * restants.length)]
}

export type Pastille = 'a-faire' | 'reussie' | 'a-revoir'

export interface Tour {
  question: Question
  pastille: number
  essai: number
}

/** Ce qu'il faut garder pour reprendre une partie plus tard */
export interface EtatPartie {
  file: Tour[]
  pastilles: Pastille[]
  premierCoup: number
}

/** Déroulé d'une partie : une question ratée revient à la fin de la file. */
export class Partie {
  readonly pastilles: Pastille[]
  /** Nombre de questions réussies du premier coup */
  premierCoup = 0
  private file: Tour[]

  constructor(questions: Question[]) {
    this.file = questions.map((question, pastille) => ({ question, pastille, essai: 1 }))
    this.pastilles = questions.map(() => 'a-faire')
  }

  static reprendre({ file, pastilles, premierCoup }: EtatPartie): Partie {
    const partie = new Partie([])
    partie.file = [...file]
    partie.pastilles.push(...pastilles)
    partie.premierCoup = premierCoup
    return partie
  }

  get etat(): EtatPartie {
    return { file: this.file, pastilles: this.pastilles, premierCoup: this.premierCoup }
  }

  get courante(): Tour | undefined {
    return this.file[0]
  }

  get total() {
    return this.pastilles.length
  }

  /** Nombre de bonnes réponses, au premier coup ou après : une question réussie ne revient pas. */
  get reussies() {
    return this.pastilles.filter((p) => p === 'reussie').length
  }

  get parfaite() {
    return this.premierCoup === this.total
  }

  /** De 1 à 3 étoiles */
  get etoiles() {
    const score = this.premierCoup / this.total
    return score >= 0.9 ? 3 : score >= 0.6 ? 2 : 1
  }

  /**
   * Enregistre la réponse et passe au tour suivant. Renvoie vrai si la question reviendra.
   * `aRevoir` permet de ne reposer qu'une partie de la question.
   */
  repondre(juste: boolean, aRevoir?: Question): boolean {
    const tour = this.file.shift()!
    this.pastilles[tour.pastille] = juste ? 'reussie' : 'a-revoir'
    if (juste) {
      if (tour.essai === 1) this.premierCoup++
      return false
    }
    if (tour.essai >= ESSAIS_MAX) return false
    this.file.push({ question: aRevoir ?? tour.question, pastille: tour.pastille, essai: tour.essai + 1 })
    return true
  }
}
