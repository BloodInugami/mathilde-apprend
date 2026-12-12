import assert from 'node:assert/strict'
import { test } from 'node:test'
import { questionsAReviser, questionsRatees, tauxDuGroupe } from '../src/progres.ts'
import type { Question, Reponse } from '../src/types.ts'

const question = (id: string, groupe: string): Question => ({
  id, groupe, type: 'qcm', question: id, choix: ['a', 'b'], reponse: 0,
})
const questions = [question('a', 'g1'), question('b', 'g1'), question('c', 'g2')]
/** 'a+' : question a réussie, 'a-' : ratée */
const suite = (...codes: string[]): Reponse[] =>
  codes.map((c) => ({ q: c[0], ok: c[1] === '+', d: '2026-12-12T10:00:00Z' }))

test('les questions ratées sont triées de la plus ratée à la moins ratée', () => {
  const bilans = questionsRatees(questions, suite('a-', 'b-', 'b-', 'c+'))
  assert.deepEqual(bilans.map((b) => [b.question.id, b.erreurs]), [['b', 2], ['a', 1]])
})

test('une question est acquise après 3 réussites de suite depuis la dernière erreur', () => {
  const acquise = (...c: string[]) => questionsRatees(questions, suite(...c))[0].acquise
  assert.equal(acquise('a-', 'a+', 'a+'), false)
  assert.equal(acquise('a-', 'a+', 'a+', 'a+'), true)
  assert.equal(acquise('a-', 'a+', 'a+', 'a+', 'a-'), false)
})

test('les questions acquises passent après les autres dans les révisions', () => {
  const bilans = questionsRatees(questions, suite('a-', 'a-', 'a+', 'a+', 'a+', 'b-'))
  assert.deepEqual(questionsAReviser(bilans, 10).map((q) => q.id), ['b', 'a'])
})

test('le taux se calcule par groupe', () => {
  const reponses = suite('a+', 'b-', 'c+')
  assert.equal(tauxDuGroupe(questions, reponses, 'g1'), 50)
  assert.equal(tauxDuGroupe(questions, reponses, 'g2'), 100)
  assert.equal(tauxDuGroupe(questions, [], 'g1'), undefined)
})
