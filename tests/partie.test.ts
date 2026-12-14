import assert from 'node:assert/strict'
import { test } from 'node:test'
import { choisirQuestions, melangerAutrement, Partie, themesProposes, tirerSticker } from '../src/partie.ts'
import type { Question } from '../src/types.ts'

const questions = Array.from({ length: 20 }, (_, i): Question => ({
  id: `q${i}`, type: 'qcm', question: '?', choix: ['a', 'b', 'c'], reponse: 0,
}))

test('une partie tire le bon nombre de questions, sans doublon', () => {
  const tirage = choisirQuestions(questions, 10, [])
  assert.equal(new Set(tirage.map((q) => q.id)).size, 10)
})

test('un mélange « ordre » ne sort jamais déjà dans l’ordre', () => {
  const bon = ['1', '2', '3']
  for (let i = 0; i < 200; i++) {
    const m = melangerAutrement(bon)
    assert.notDeepEqual(m, bon)
    assert.deepEqual([...m].sort(), bon)
  }
})

test('une partie sans faute est parfaite', () => {
  const p = new Partie(questions.slice(0, 10))
  while (p.courante) p.repondre(true)
  assert.ok(p.parfaite)
  assert.equal(p.etoiles, 3)
})

test('une question ratée revient à la fin, et la partie n’est plus parfaite', () => {
  const p = new Partie(questions.slice(0, 3))
  assert.equal(p.repondre(false), true)
  p.repondre(true)
  p.repondre(true)
  assert.equal(p.courante?.question.id, 'q0')
  p.repondre(true)
  assert.equal(p.courante, undefined)
  assert.equal(p.premierCoup, 2)
  assert.deepEqual(p.pastilles, ['reussie', 'reussie', 'reussie'])
})

test('une partie se termine même si tout est raté', () => {
  const p = new Partie(questions.slice(0, 2))
  let tours = 0
  while (p.courante) { p.repondre(false); tours++ }
  assert.equal(tours, 6)
  assert.equal(p.etoiles, 1)
})

test('un sticker déjà gagné ne ressort jamais, et l’album finit par être complet', () => {
  const stickers = ['a', 'b', 'c'].map((id) => ({ id, emoji: id, nom: id, theme: 'a' }))
  const gagnes: string[] = []
  for (let s; (s = tirerSticker(stickers, gagnes)); ) gagnes.push(s.id)
  assert.deepEqual([...gagnes].sort(), ['a', 'b', 'c'])
})

test('une partie reprise continue exactement où elle en était', () => {
  const p = new Partie(questions.slice(0, 3))
  p.repondre(false)
  p.repondre(true)
  const reprise = Partie.reprendre(JSON.parse(JSON.stringify(p.etat)))
  assert.deepEqual(reprise.etat, p.etat)
  assert.equal(reprise.courante?.question.id, 'q2')
  reprise.repondre(true)
  assert.equal(reprise.courante?.question.id, 'q0')
  reprise.repondre(true)
  assert.equal(reprise.courante, undefined)
  assert.equal(reprise.premierCoup, 2)
  assert.equal(reprise.total, 3)
})

test('on propose deux thèmes différents, toujours pas finis, et stables', () => {
  const restants = ['a', 'b', 'c', 'c'].map((theme, i) => ({ id: `${i}`, nom: '', theme }))
  const vus = new Set<string>()
  for (let n = 0; n < 40; n++) {
    const deux = themesProposes(restants, n)
    assert.equal(new Set(deux).size, 2)
    assert.deepEqual(themesProposes(restants, n), deux)
    deux.forEach((t) => vus.add(t))
  }
  assert.equal(vus.size, 3)
  assert.deepEqual(themesProposes(restants.slice(2), 5), ['c'])
  assert.deepEqual(themesProposes([], 5), [])
})
