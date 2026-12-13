import type { Reponse } from './types.ts'

const PREFIXE = 'mathilde-apprend:'

export interface Progression {
  bonbons: number
  stickers: string[]
  /** Stickers gagnés mais pas encore choisis */
  aChoisir: number
  sujets: Record<string, { parties: number; reponses: Reponse[] }>
}

const vide = (): Progression => ({ bonbons: 0, stickers: [], aChoisir: 0, sujets: {} })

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

// Le mode test a sa propre sauvegarde. Il n'est pas mémorisé : recharger la page
// ramène toujours à la vraie progression.
let modeTest = false
let progression = charger('progression', vide())

const cle = () => (modeTest ? 'progression-test' : 'progression')
const sauver = () => ecrire(cle(), progression)

export const estModeTest = () => modeTest

export function changerModeTest(actif: boolean) {
  modeTest = actif
  progression = charger(cle(), vide())
}

export function reinitialiser() {
  progression = vide()
  sauver()
}

/** Contenu du fichier de sauvegarde */
export const exporter = () => JSON.stringify({ jeu: 'mathilde-apprend', progression })

const estObjet = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v)
const estCompte = (v: unknown) => Number.isInteger(v) && (v as number) >= 0
const estReponse = (v: unknown) =>
  estObjet(v) && typeof v.q === 'string' && typeof v.ok === 'boolean' && typeof v.d === 'string'
const estSuivi = (v: unknown) =>
  estObjet(v) && estCompte(v.parties) && Array.isArray(v.reponses) && v.reponses.every(estReponse)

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
      Object.values(p.sujets).every(estSuivi)
    return valide ? (p as unknown as Progression) : null
  } catch {
    return null
  }
}

export function restaurer(sauvegarde: Progression) {
  progression = sauvegarde
  sauver()
}

export const bonbons = () => progression.bonbons

export function gagnerBonbons(nombre: number) {
  progression.bonbons += nombre
  sauver()
}

export const stickersGagnes = (): readonly string[] => progression.stickers

export const stickersAChoisir = () => progression.aChoisir

export function offrirStickers(nombre: number) {
  progression.aChoisir += nombre
  sauver()
}

export function prendreSticker(id: string) {
  progression.stickers.push(id)
  progression.aChoisir--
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
const reglages = charger('reglages', { sujet: '', muet: false })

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
