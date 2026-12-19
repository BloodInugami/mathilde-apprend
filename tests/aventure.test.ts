import assert from 'node:assert/strict'
import { test } from 'node:test'
import { avantCoffre, caseDe, casesGagnees, CASES, decorDe, niveauDe, prochaineCase, tresorDe } from '../src/aventure.ts'
import { Partie } from '../src/partie.ts'
import {
  aventure, changerModeTest, exporter, faireUnPas, lireSauvegarde, rapprocherDragon, reinitialiser, restaurer,
} from '../src/stockage.ts'
import type { Question } from '../src/types.ts'

test('un coffre toutes les 10 cases, et le grand trésor à la case 30', () => {
  const trouves = Array.from({ length: 61 }, (_, pas) => [pas, tresorDe(pas)] as const).filter(([, t]) => t)
  assert.deepEqual(trouves.map(([pas]) => pas), [10, 20, 30, 40, 50, 60])
  assert.deepEqual(tresorDe(10, () => 0), { bonbons: 10, stickers: 0, legendaire: false, grand: false })
  assert.equal(tresorDe(20, () => 0.999)!.bonbons, 20)
  for (let i = 0; i < 200; i++) {
    const { bonbons } = tresorDe(10)!
    assert.ok(Number.isInteger(bonbons) && bonbons >= 10 && bonbons <= 20)
  }
  assert.deepEqual(tresorDe(30), { bonbons: 25, stickers: 1, legendaire: true, grand: true })
  assert.equal(avantCoffre(0), 10)
  assert.equal(avantCoffre(17), 3)
})

test('après 30 cases, un nouveau chemin s’ouvre, et les décors tournent en boucle', () => {
  assert.deepEqual([0, 29, 30, 60, 90].map(niveauDe), [1, 1, 2, 3, 4])
  assert.deepEqual([0, 29, 30, 31].map(caseDe), [0, 29, 0, 1])
  assert.deepEqual([1, 2, 3, 4].map(decorDe), ['jungle', 'temple', 'riviere', 'jungle'])
  assert.equal(CASES, 30)
})

test('la position est sauvegardée, restaurée, remise à zéro, et séparée en mode test', () => {
  reinitialiser()
  for (let i = 0; i < 18; i++) rapprocherDragon()
  assert.equal(faireUnPas(), 1)
  assert.deepEqual(aventure(), { pas: 4, vus: 1, reste: 2 })
  const fichier = exporter()
  reinitialiser()
  assert.deepEqual(aventure(), { pas: 0, vus: 0, reste: 0 })
  restaurer(lireSauvegarde(fichier)!)
  assert.deepEqual(aventure(), { pas: 4, vus: 1, reste: 2 })
  changerModeTest(true)
  assert.deepEqual(aventure(), { pas: 0, vus: 0, reste: 0 })
})

test('une sauvegarde d’avant l’aventure marche encore, une position impossible est refusée', () => {
  const ancienne = { bonbons: 3, stickers: [], aChoisir: 0, sujets: {} }
  const fichier = (progression: unknown) => JSON.stringify({ jeu: 'mathilde-apprend', progression })
  assert.deepEqual(lireSauvegarde(fichier(ancienne))!.aventure, { pas: 0, vus: 0, reste: 0 })
  // Une sauvegarde d'avant le passage à 4 réponses par case, avec 4 réponses gardées : une case de plus.
  assert.deepEqual(lireSauvegarde(fichier({ ...ancienne, aventure: { pas: 2, vus: 1, reste: 4 } }))!.aventure, { pas: 3, vus: 1, reste: 0 })
  for (const aventure of [null, {}, { pas: 1, vus: 2, reste: 0 }, { pas: -1, vus: 0, reste: 0 }, { pas: 1.5, vus: 0, reste: 0 }])
    assert.equal(lireSauvegarde(fichier({ ...ancienne, aventure })), null)
})

test('le dragon avance d’une case toutes les 4 bonnes réponses, d’une partie à l’autre', () => {
  assert.equal(casesGagnees(10, 10), 2)
  assert.equal(casesGagnees(3, 3), 0)
  assert.equal(casesGagnees(12, 8), 2)
  assert.equal(prochaineCase(0), 'Plus que 4 bonnes réponses !')
  assert.equal(prochaineCase(3), 'Plus que 1 bonne réponse !')
  reinitialiser()
  for (let i = 0; i < 3; i++) rapprocherDragon()
  assert.deepEqual(aventure(), { pas: 0, vus: 0, reste: 3 })
  rapprocherDragon()
  assert.deepEqual(aventure(), { pas: 1, vus: 0, reste: 0 })
})

test('une question réussie compte une fois, même au deuxième essai', () => {
  const questions = ['a', 'b'].map((id): Question => ({ id, type: 'qcm', question: '?', choix: ['a', 'b'], reponse: 0 }))
  const p = new Partie(questions)
  p.repondre(false)
  p.repondre(true)
  p.repondre(true)
  assert.equal(p.reussies, 2)
  const ratee = new Partie(questions)
  while (ratee.courante) ratee.repondre(false)
  assert.equal(ratee.reussies, 0)
})
