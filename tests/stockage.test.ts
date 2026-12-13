import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  bonbons, exporter, gagnerBonbons, lireSauvegarde, noterPartie, noterReponse, offrirStickers, partiesDu,
  prendreSticker, reinitialiser, reponsesDu, restaurer, stickersAChoisir, stickersGagnes,
} from '../src/stockage.ts'

test('une sauvegarde restaurée rend toute la progression', () => {
  gagnerBonbons(12)
  offrirStickers(2)
  prendreSticker('renard')
  noterReponse('religions', 'q01', false)
  noterPartie('religions')
  const fichier = exporter()

  reinitialiser()
  assert.equal(bonbons(), 0)

  restaurer(lireSauvegarde(fichier)!)
  assert.equal(bonbons(), 12)
  assert.equal(stickersAChoisir(), 1)
  assert.deepEqual(stickersGagnes(), ['renard'])
  assert.equal(partiesDu('religions'), 1)
  assert.equal(reponsesDu('religions')[0].q, 'q01')
})

test('un fichier étranger ou abîmé est refusé', () => {
  const bon = { bonbons: 1, stickers: [], aChoisir: 0, sujets: {} }
  const fichier = (progression: unknown) => JSON.stringify({ jeu: 'mathilde-apprend', progression })
  assert.ok(lireSauvegarde(fichier(bon)))
  for (const mauvais of [
    '', 'bonjour', 'null', '[]', '{}', JSON.stringify({ progression: bon }), fichier(null),
    fichier({ ...bon, bonbons: '1' }), fichier({ ...bon, stickers: [3] }), fichier({ ...bon, sujets: [] }),
    fichier({ ...bon, sujets: { religions: { parties: 1 } } }),
    fichier({ ...bon, sujets: { religions: { parties: 1, reponses: [null] } } }),
  ]) assert.equal(lireSauvegarde(mauvais), null, mauvais)
})
