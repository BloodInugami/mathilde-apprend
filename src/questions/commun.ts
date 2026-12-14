import { h, riche } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import { melanger } from '../partie.ts'
import { aDesLettres, queDesEmojis, sansAccolades } from '../texte.ts'
import type { Paire, Question, Sujet } from '../types.ts'

export interface Contexte {
  sujet: Sujet
  /** À appeler une seule fois. `aRevoir` : version réduite de la question à reposer plus tard. */
  repondre(juste: boolean, aRevoir?: Question): void
}

/** Ce qu'un type de question doit savoir faire. */
export interface TypeQuestion<Q> {
  /** Faux si ce téléphone ne peut pas poser la question : elle est alors sautée */
  disponible?(): boolean
  afficher(question: Q, contexte: Contexte): HTMLElement
  /** Texte de la question, pour l'espace parent */
  texte(question: Q): string
  /** Bonne réponse, montrée après une erreur */
  solution(question: Q, sujet: Sujet): string
  /** Texte affiché après la réponse quand la question n'a pas d'explication */
  rappel?(question: Q): string
  /** Titre gentil quand la réponse n'est pas comptée juste mais que l'enfant est allé au bout */
  toujoursFini?: string
}

/** Attend un peu, puis continue, sauf si l'enfant a quitté l'écran entre-temps. */
export function plusTard(ecran: HTMLElement, duree: number, suite: () => void) {
  setTimeout(() => ecran.isConnected && suite(), duree)
}

export function enonce(texte: string) {
  return h('div.enonce', {}, h('h1', {}, ...riche(texte)), boutonLire(texte))
}

/** « {one} : 1, {two} : 2 », ou « 2 + 1 = 3 » pour des calculs */
export function textePaires(paires: readonly Paire[]) {
  return paires.map(([a, b]) => (aDesLettres(a + b) || queDesEmojis(b) ? `${a} : ${b}` : `${a} = ${b}`)).join(', ')
}

/** Un choix sans aucune lettre est un emoji ou un nombre : on l'affiche en grand. */
export const enGrand = (texte: string) => (aDesLettres(texte) ? undefined : h('span.emoji', {}, texte))

export interface Option {
  texte: string
  juste: boolean
  contenu?: Node | string
}

/** Une liste de gros boutons, chacun avec son 🔊 (sauf les emojis seuls). Le premier toucher compte. */
export function listeDeChoix(options: Option[], repondre: (juste: boolean) => void, { melange = true, lire = true } = {}) {
  const boutons: HTMLButtonElement[] = []
  const lignes = (melange ? melanger(options) : options).map((option) => {
    const bouton = h<HTMLButtonElement>(
      'button.choix',
      {
        type: 'button',
        'aria-label': option.contenu ? sansAccolades(option.texte) : undefined,
        'data-juste': option.juste,
        onclick: () => {
          for (const b of boutons) {
            b.disabled = true
            if (b.dataset.juste !== undefined) b.classList.add('bonne')
            // On ne garde que la bonne réponse et celle touchée, pour laisser la place à l'explication.
            else if (b !== bouton) b.parentElement!.hidden = true
          }
          if (!option.juste) bouton.classList.add('ratee')
          repondre(option.juste)
        },
      },
      ...(option.contenu ? [option.contenu] : riche(option.texte)),
    )
    boutons.push(bouton)
    return h('div.ligne', {}, bouton, lire && !queDesEmojis(option.texte) && boutonLire(option.texte))
  })
  return h('div.liste-choix', {}, ...lignes)
}
