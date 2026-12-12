export interface Groupe {
  id: string
  nom: string
  symbole: string
  couleur: string
  fiche: Record<string, string>
}

interface Base {
  id: string
  explication?: string
}

export interface QuestionQcm extends Base {
  type: 'qcm'
  question: string
  choix: string[]
  reponse: number
}

/** Comme un qcm, mais les choix sont des noms de dessins (public/dessins/) */
export interface QuestionSymbole extends Base {
  type: 'symbole'
  question: string
  choix: string[]
  reponse: number
}

/** Phrase avec ___ à compléter */
export interface QuestionTrou extends Base {
  type: 'trou'
  phrase: string
  choix: string[]
  reponse: number
}

export interface QuestionVraiFaux extends Base {
  type: 'vrai_faux'
  question: string
  reponse: boolean
}

export type Question = QuestionQcm | QuestionSymbole | QuestionTrou | QuestionVraiFaux

export interface Sticker {
  id: string
  emoji: string
  nom: string
}

export interface Recompenses {
  bonbons_par_bonne_reponse: number
  bonbons_bonus_partie_parfaite: number
  questions_par_partie: number
  stickers: Sticker[]
}

export interface Sujet {
  /** Nom du fichier sans .json */
  id: string
  theme: string
  emoji?: string
  groupes: Groupe[]
  questions: Question[]
  recompenses: Recompenses
}

/** Une réponse donnée par l'enfant, gardée pour l'écran « Ses progrès ». */
export interface Reponse {
  q: string
  ok: boolean
  /** Date ISO */
  d: string
}
