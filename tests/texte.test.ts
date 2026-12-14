import assert from 'node:assert/strict'
import { test } from 'node:test'
import { estJouable } from '../src/questions/index.ts'
import { aLire, completer, majuscule, morceaux, queDesEmojis } from '../src/texte.ts'
import type { Question } from '../src/types.ts'

const lu = (texte: string) => aLire(texte).map((m) => (m.etranger ? `en:${m.texte}` : m.texte))

test('les accolades séparent les mots étrangers du français', () => {
  assert.deepEqual(morceaux("{Red}, c'est rouge."), [
    { texte: 'Red', etranger: true },
    { texte: ", c'est rouge.", etranger: false },
  ])
  assert.deepEqual(morceaux('Bonjour'), [{ texte: 'Bonjour', etranger: false }])
})

test('la voix change de langue à chaque morceau, et saute le trou et la ponctuation', () => {
  assert.deepEqual(lu("{Red}, c'est rouge."), ['en:Red', "c'est rouge."])
  assert.deepEqual(lu('On dit {good ___}.'), ['On dit', 'en:good'])
  assert.deepEqual(lu('On dit {___ you}.'), ['On dit', 'en:you'])
  assert.deepEqual(lu('3 + ___ = 5'), ['3 +', '= 5'])
})

test('un mot entre accolades complète un trou entre accolades', () => {
  assert.equal(completer('On dit {___ you}.', '{thank}'), 'On dit {thank you}.')
  assert.equal(completer('On dit {good ___}.', '{night}'), 'On dit {good night}.')
  assert.equal(completer('On dit ___.', '{goodbye}'), 'On dit {goodbye}.')
  assert.equal(completer('3 + ___ = 5', '2'), '3 + 2 = 5')
})

test('une majuscule va sur la première lettre, même entre accolades', () => {
  assert.equal(majuscule('{thank you}'), '{Thank you}')
  assert.equal(majuscule('la Torah'), 'La Torah')
  assert.equal(majuscule('3 pommes'), '3 pommes')
})

test('un emoji seul est reconnu, pas un chiffre ni un mot', () => {
  assert.ok(queDesEmojis('🔴'))
  assert.ok(!queDesEmojis('3'))
  assert.ok(!queDesEmojis('{red}'))
})

test('un type de question inconnu est ignoré', () => {
  assert.equal(estJouable({ id: 'x', type: 'inconnu' } as unknown as Question), false)
})

test('sans synthèse vocale (ici, Node), les questions « ecoute » sont sautées', () => {
  assert.equal(estJouable({ id: 'x', type: 'ecoute', dire: '{red}', choix: ['🔴', '🔵'], reponse: 0 }), false)
  assert.equal(estJouable({ id: 'x', type: 'qcm', question: '?', choix: ['a', 'b'], reponse: 0 }), true)
})
