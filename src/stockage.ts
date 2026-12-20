import { CASES_PAR_QUIZ } from './aventure.ts'
import type { EtatPartie } from './partie.ts'
import type { Reponse } from './types.ts'

const PREFIXE = 'mathilde-apprend:'

export interface Progression {
  bonbons: number
  stickers: string[]
  /** Stickers gagnés mais pas encore choisis */
  aChoisir: number
  sujets: Record<string, { parties: number; reponses: Reponse[] }>
  /** Cases gagnées par le dragon, et cases déjà parcourues sur la carte */
  aventure: { pas: number; vus: number }
}

const vide = (): Progression => ({ bonbons: 0, stickers: [], aChoisir: 0, sujets: {}, aventure: { pas: 0, vus: 0 } })

function charger<T extends object>(cle: string, defaut: T): T {
  try {
    return { ...defaut, ...JSON.parse(localStorage.getItem(PREFIXE + cle) ?? '{}') }
  } catch {
    return defaut
  }
}

function ecrire(cle: string, valeur: unknown) {
  try {
    localStorage.setItem(PREFIXE + cle, JSON.stringify(valeur))
  } catch {
    // Stockage plein ou bloqué : le jeu continue, sans mémoriser.
  }
}

/** Ajoute les champs qui n'existaient pas encore quand cette progression a été enregistrée. */
function completer(p: Partial<Progression>): Progression {
  // `reste` comptait les bonnes réponses vers la case suivante, avant le passage aux cases par quiz.
  const { pas, vus } = { ...vide().aventure, ...p.aventure }
  return { ...vide(), ...p, aventure: { pas, vus } }
}

const chargerProgression = (cle: string) => completer(charger<Partial<Progression>>(cle, {}))

// Le mode test a sa propre sauvegarde. Il n'est pas mémorisé : recharger la page
// ramène toujours à la vraie progression.
let modeTest = false
let progression = chargerProgression('progression')

const cle = () => (modeTest ? 'progression-test' : 'progression')
const sauver = () => ecrire(cle(), progression)

export const estModeTest = () => modeTest

export function changerModeTest(actif: boolean) {
  modeTest = actif
  // Chaque entrée en mode test repart d'une partie neuve, avec toutes les questions du moment.
  if (actif) oublierEnCours()
  progression = chargerProgression(cle())
}

export function reinitialiser() {
  progression = vide()
  sauver()
  oublierEnCours()
}

/** Contenu du fichier de sauvegarde */
export const exporter = () => JSON.stringify({ jeu: 'mathilde-apprend', progression })

const estObjet = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const estCompte = (v: unknown) => Number.isInteger(v) && (v as number) >= 0
const estReponse = (v: unknown) =>
  estObjet(v) && typeof v.q === 'string' && typeof v.ok === 'boolean' && typeof v.d === 'string'
const estSuivi = (v: unknown) =>
  estObjet(v) && estCompte(v.parties) && Array.isArray(v.reponses) && v.reponses.every(estReponse)

const estAventure = (v: unknown) =>
  estObjet(v) && estCompte(v.pas) && estCompte(v.vus) && (v.reste === undefined || estCompte(v.reste)) && (v.vus as number) <= (v.pas as number)

/** Lit un fichier de sauvegarde. Rend null si ce n'en est pas un, ou s'il est abîmé. */
export function lireSauvegarde(texte: string): Progression | null {
  try {
    const { jeu, progression: p } = JSON.parse(texte)
    const valide =
      jeu === 'mathilde-apprend' &&
      estObjet(p) &&
      estCompte(p.bonbons) &&
      estCompte(p.aChoisir) &&
      Array.isArray(p.stickers) &&
      p.stickers.every((s) => typeof s === 'string') &&
      estObjet(p.sujets) &&
      Object.values(p.sujets).every(estSuivi) &&
      // Les fichiers d'avant l'aventure n'ont pas ce champ : le dragon part du début.
      (p.aventure === undefined || estAventure(p.aventure))
    return valide ? completer(p) : null
  } catch {
    return null
  }
}

export function restaurer(sauvegarde: Progression) {
  progression = sauvegarde
  sauver()
  oublierEnCours()
}

// Parties commencées et pas finies, une par sujet. Rangées à part : elles ne vont pas dans le fichier de sauvegarde.
const cleEnCours = () => (modeTest ? 'en-cours-test' : 'en-cours')
const enCours = () => charger<Record<string, EtatPartie>>(cleEnCours(), {})
const oublierEnCours = () => ecrire(cleEnCours(), {})

export const partieEnCours = (sujet: string): EtatPartie | undefined => enCours()[sujet]

/** Garde la partie en cours. Sans état, l'oublie. */
export function noterEnCours(sujet: string, etat?: EtatPartie) {
  ecrire(cleEnCours(), { ...enCours(), [sujet]: etat })
}

export const bonbons = () => progression.bonbons

export function gagnerBonbons(nombre: number) {
  progression.bonbons += nombre
  sauver()
}

export const aventure = (): Readonly<Progression['aventure']> => progression.aventure

/** Un quiz terminé : le dragon gagne CASES_PAR_QUIZ cases. */
export function avancerDragon() {
  progression.aventure.pas += CASES_PAR_QUIZ
  sauver()
}

/** Le dragon avance d'une case sur la carte. Renvoie où il est. */
export function faireUnPas() {
  progression.aventure.vus++
  sauver()
  return progression.aventure.vus
}

export const stickersGagnes = (): readonly string[] => progression.stickers

export const stickersAChoisir = () => progression.aChoisir

export function offrirStickers(nombre: number) {
  progression.aChoisir += nombre
  sauver()
}

export function prendreSticker(id: string) {
  progression.aChoisir--
  gagnerSticker(id)
}

/** Un sticker donné directement, sans passer par le choix (les légendaires). */
export function gagnerSticker(id: string) {
  progression.stickers.push(id)
  sauver()
}

function duSujet(id: string) {
  return (progression.sujets[id] ??= { parties: 0, reponses: [] })
}

export const reponsesDu = (sujet: string): readonly Reponse[] => duSujet(sujet).reponses
export const partiesDu = (sujet: string) => duSujet(sujet).parties

export function noterReponse(sujet: string, question: string, juste: boolean) {
  duSujet(sujet).reponses.push({ q: question, ok: juste, d: new Date().toISOString() })
  sauver()
}

export function noterPartie(sujet: string) {
  duSujet(sujet).parties++
  sauver()
}

// Réglages du téléphone, communs aux deux sauvegardes
export type Couverture = 'noel' | 'arc-en-ciel'

const reglages = charger<{ sujet: string; muet: boolean; couverture: Couverture }>('reglages', {
  sujet: '',
  muet: false,
  couverture: 'noel',
})

export const sujetChoisi = () => reglages.sujet

export function choisirSujet(id: string) {
  reglages.sujet = id
  ecrire('reglages', reglages)
}

export const estMuet = () => reglages.muet

export function changerMuet() {
  reglages.muet = !reglages.muet
  ecrire('reglages', reglages)
}

/** L'image de l'accueil, choisie dans l'espace parent */
export const couverture = () => reglages.couverture

export function choisirCouverture(choix: Couverture) {
  reglages.couverture = choix
  ecrire('reglages', reglages)
}
