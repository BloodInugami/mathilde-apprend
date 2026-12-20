import assert from 'node:assert/strict'
import { test } from 'node:test'
import { nomDuDessin } from '../src/dessins.ts'

test('retrouve un dessin malgré les articles, accents et précisions', () => {
  const dispo = ['eglise', 'croissant', 'menorah']
  assert.equal(nomDuDessin("l'église", dispo), 'eglise')
  assert.equal(nomDuDessin('croissant et étoile', dispo), 'croissant')
  assert.equal(nomDuDessin('menorah (chandelier à 7 branches)', dispo), 'menorah')
  assert.equal(nomDuDessin('le baptême', dispo), undefined)
  assert.equal(nomDuDessin("l'œil d'Horus", ['oeil-horus']), 'oeil-horus')
})
