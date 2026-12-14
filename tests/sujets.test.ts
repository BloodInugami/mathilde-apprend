import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { queDesEmojis } from '../src/texte.ts'
import type { Paire, Question, Sticker, Sujet } from '../src/types.ts'

// Vérifie chaque sujet avant la mise en ligne : une faute dans un JSON bloque le
// déploiement avec un message clair, et l'ancienne version du site reste en place.

const TYPES = ['qcm', 'symbole', 'trou', 'tri', 'vrai_faux', 'memory', 'ecoute', 'ordre']
/** Types acceptés dans les JSON, mais que le jeu saute tant qu'il ne sait pas les afficher */
const A_VENIR = ['relier']

/** Tous les textes d'une question ou d'une fiche, où qu'ils soient */
const textes = (v: unknown): string[] =>
  typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(textes) : []

function verifierPaires(paires: Paire[], min: number, max: number, ou: string) {
  assert.ok(paires?.length >= min && paires.length <= max, `${ou} : il faut ${min} à ${max} paires`)
  for (const p of paires) assert.ok(p.length === 2 && p[0] && p[1], `${ou} : une paire, c'est 2 textes`)
  assert.equal(new Set(paires.flat()).size, paires.length * 2, `${ou} : deux fois le même texte dans les paires`)
}

function verifier(q: Question, groupes: string[]) {
  const ou = `question ${q.id}`
  if (A_VENIR.includes(q.type)) return
  assert.ok(TYPES.includes(q.type), `${ou} : type inconnu « ${q.type} »`)
  if (q.groupe) assert.ok(groupes.includes(q.groupe), `${ou} : groupe inconnu « ${q.groupe} »`)
  if (q.image !== undefined) assert.ok(q.image && queDesEmojis(q.image), `${ou} : « image » ne doit contenir que des emojis`)
  if (q.type === 'qcm' || q.type === 'symbole' || q.type === 'trou' || q.type === 'ecoute') {
    assert.ok(q.choix?.length >= 2, `${ou} : il faut au moins 2 choix`)
    assert.equal(new Set(q.choix).size, q.choix.length, `${ou} : deux choix identiques`)
    assert.ok(q.choix[q.reponse] !== undefined, `${ou} : « reponse » doit être entre 0 et ${q.choix.length - 1}`)
  }
  if (q.type === 'trou') assert.match(q.phrase ?? '', /___/, `${ou} : il manque ___ dans la phrase`)
  else if (q.type === 'tri') {
    assert.ok(q.consigne, `${ou} : il manque « consigne »`)
    for (const c of q.cases) assert.ok(groupes.includes(c), `${ou} : case inconnue « ${c} »`)
    for (const e of q.elements) assert.ok(q.cases.includes(e.case), `${ou} : « ${e.label} » n'a pas de case`)
  } else if (q.type === 'memory') {
    assert.ok(q.consigne, `${ou} : il manque « consigne »`)
    verifierPaires(q.paires, 3, 5, ou)
  } else if (q.type === 'ordre') {
    assert.ok(q.consigne, `${ou} : il manque « consigne »`)
    assert.ok(q.elements?.length >= 3 && q.elements.length <= 5, `${ou} : il faut 3 à 5 éléments`)
    assert.equal(new Set(q.elements).size, q.elements.length, `${ou} : deux éléments identiques`)
  } else if (q.type === 'ecoute') assert.match(q.dire ?? '', /\p{L}/u, `${ou} : « dire » est vide`)
  else assert.ok(q.question, `${ou} : il manque « question »`)
  if (q.type === 'vrai_faux') assert.equal(typeof q.reponse, 'boolean', `${ou} : « reponse » doit être true ou false`)
}

for (const fichier of readdirSync('public/sujets').filter((f) => f.endsWith('.json'))) {
  test(`sujet ${fichier}`, () => {
    const texte = readFileSync(`public/sujets/${fichier}`, 'utf8')
    assert.ok(!texte.includes('—'), 'pas de tiret cadratin dans les textes')
    const sujet = JSON.parse(texte) as Sujet
    assert.ok(sujet.theme, 'il manque « theme »')
    assert.ok(Array.isArray(sujet.groupes), 'il manque « groupes » (une liste, qui peut être vide)')
    for (const g of sujet.groupes) assert.ok(g.id && g.nom && g.couleur && g.fiche, `groupe incomplet : ${g.id}`)
    for (const t of textes(sujet)) assert.match(t, /^([^{}]|\{[^{}]+\})*$/, `accolades mal fermées : « ${t} »`)
    if (textes(sujet).some((t) => t.includes('{'))) assert.ok(sujet.langue_etrangere, 'il manque « langue_etrangere »')
    const ids = sujet.questions.map((q) => q.id)
    assert.equal(new Set(ids).size, ids.length, 'deux questions ont le même id')
    for (const q of sujet.questions) verifier(q, sujet.groupes.map((g) => g.id))
    const r = sujet.recompenses
    assert.ok(r?.questions_par_partie > 0, 'il manque « recompenses »')
  })
}

test('stickers', () => {
  const stickers = JSON.parse(readFileSync('src/stickers.json', 'utf8')) as Sticker[]
  for (const s of stickers) {
    assert.ok(s.id && s.nom, `sticker incomplet : ${s.id} (il faut « id », « nom » et « theme »)`)
    assert.match(s.theme ?? '', /^\S+ \S/, `sticker ${s.id} : « theme » doit être un emoji puis un nom`)
    assert.ok(s.emoji || existsSync(`public/dessins/${s.id}.svg`), `sticker ${s.id} : ni emoji, ni dessin`)
  }
  assert.equal(new Set(stickers.map((s) => s.id)).size, stickers.length, 'deux stickers ont le même id')
})
