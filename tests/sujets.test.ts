import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'

for (const fichier of readdirSync('public/sujets')) {
  test(`${fichier} est un JSON lisible`, () => {
    const sujet = JSON.parse(readFileSync(`public/sujets/${fichier}`, 'utf8'))
    assert.ok(sujet.theme && sujet.questions.length)
  })
}
