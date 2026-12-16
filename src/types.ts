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
  /** Ligne d'emojis montrée en grand sous l'énoncé, jamais lue */
  image?: string
  /** Groupe concerné, pour le taux de réussite par groupe. Absent si la question en mélange plusieurs. */
  groupe?: string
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

export interface ElementTri {
  label: string
  /** id du groupe où le ranger */
  case: string
}

/** Images à ranger dans les maisons des groupes */
export interface QuestionTri extends Base {
  type: 'tri'
  consigne: string
  cases: string[]
  elements: ElementTri[]
}

/** Deux choses qui vont ensemble */
export type Paire = [string, string]

/** Cartes à retourner, deux par deux */
export interface QuestionMemory extends Base {
  type: 'memory'
  consigne: string
  paires: Paire[]
}

/** Un mot à écouter, puis à reconnaître parmi les choix */
export interface QuestionEcoute extends Base {
  type: 'ecoute'
  /** Lu par la voix, jamais affiché avant la réponse */
  dire: string
  choix: string[]
  reponse: number
}

/** Étiquettes à remettre dans l'ordre */
export interface QuestionOrdre extends Base {
  type: 'ordre'
  consigne: string
  /** Dans le bon ordre */
  elements: string[]
}

/** Deux colonnes à relier */
export interface QuestionRelier extends Base {
  type: 'relier'
  consigne: string
  paires: Paire[]
}

export type Question = QuestionQcm | QuestionSymbole | QuestionTrou | QuestionVraiFaux | QuestionTri | QuestionMemory | QuestionEcoute | QuestionOrdre | QuestionRelier

export interface Sticker {
  id: string
  /** Sans emoji, on montre le dessin public/dessins/<id>.svg */
  emoji?: string
  nom: string
  /** Onglet de l'album, par exemple « 🐾 Animaux » */
  theme: string
  /** Pour un élément chimique : affiché comme une case du tableau périodique */
  element?: { numero: number; symbole: string; couleur: string }
  /** Sticker légendaire, doré : on ne le trouve que dans le grand trésor de l'aventure */
  legendaire?: boolean
  /** D'où vient la légende, après « Dragon » : « de Chine » */
  origine?: string
}

export interface Recompenses {
  bonbons_par_bonne_reponse: number
  bonbons_bonus_partie_parfaite: number
  /** Stickers en plus pour une partie parfaite (0 si absent) */
  stickers_bonus_partie_parfaite?: number
  questions_par_partie: number
}

export interface Sujet {
  /** Nom du fichier sans .json */
  id: string
  theme: string
  emoji?: string
  /** Langue des mots entre accolades, par exemple « en-GB » */
  langue_etrangere?: string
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
