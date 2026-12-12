import type { Question, Reponse } from './types.ts'

/** Bonnes réponses d'affilée, après une erreur, pour qu'une question soit acquise */
const SUITE_ACQUISE = 3

export interface Bilan {
  question: Question
  erreurs: number
  reussites: number
  dernier: string
  acquise: boolean
}

/** Pourcentage de bonnes réponses, ou rien s'il n'y en a aucune. */
export function taux(reponses: readonly Reponse[]): number | undefined {
  if (!reponses.length) return undefined
  return Math.round((100 * reponses.filter((r) => r.ok).length) / reponses.length)
}

export function tauxDuGroupe(questions: readonly Question[], reponses: readonly Reponse[], groupe: string) {
  const ids = new Set(questions.filter((q) => q.groupe === groupe).map((q) => q.id))
  return taux(reponses.filter((r) => ids.has(r.q)))
}

/** Les questions ratées au moins une fois, de la plus ratée à la moins ratée. */
export function questionsRatees(questions: readonly Question[], reponses: readonly Reponse[]): Bilan[] {
  return questions
    .map((question) => {
      const siennes = reponses.filter((r) => r.q === question.id)
      const erreurs = siennes.filter((r) => !r.ok).length
      const depuisErreur = siennes.length - 1 - siennes.findLastIndex((r) => !r.ok)
      return {
        question,
        erreurs,
        reussites: siennes.length - erreurs,
        dernier: siennes.at(-1)?.d ?? '',
        acquise: erreurs > 0 && depuisErreur >= SUITE_ACQUISE,
      }
    })
    .filter((b) => b.erreurs > 0)
    .sort((a, b) => b.erreurs - a.erreurs || a.reussites - b.reussites)
}

/** Les questions à revoir d'abord (celles déjà acquises passent après), les plus ratées en tête. */
export function questionsAReviser(bilans: readonly Bilan[], nombre: number): Question[] {
  return [...bilans.filter((b) => !b.acquise), ...bilans.filter((b) => b.acquise)]
    .slice(0, nombre)
    .map((b) => b.question)
}
