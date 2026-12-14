import { h, riche } from '../dom.ts'
import { choisirQuestions } from '../partie.ts'
import { questionsAReviser, questionsRatees, taux, tauxDuGroupe, type Bilan } from '../progres.ts'
import { estJouable, typeDe } from '../questions/index.ts'
import { estModeTest, partiesDu, reponsesDu } from '../stockage.ts'
import type { Sujet } from '../types.ts'
import { jouer } from './partie.ts'

const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`

function jauge(nom: string, valeur: number | undefined, couleur: string) {
  return h(
    'div.jauge',
    {},
    h('span', {}, nom),
    h('strong', {}, valeur === undefined ? 'pas encore vu' : `${valeur} %`),
    h('div.barre', {}, h('i', { style: `width: ${valeur ?? 0}%; background: ${couleur}` })),
  )
}

function ligneRatee({ question, erreurs, reussites, dernier, acquise }: Bilan, sujet: Sujet) {
  const type = typeDe(question)
  const date = new Date(dernier).toLocaleDateString('fr-CH', { day: 'numeric', month: 'long' })
  return h(
    'li',
    {},
    h('strong', {}, ...riche(type.texte(question))),
    h('span', {}, ...riche(`Réponse : ${type.solution(question, sujet)}`)),
    h(
      'span.petit',
      {},
      `${pluriel(erreurs, 'erreur')}, ${pluriel(reussites, 'réussite')}. Dernier essai\u00a0: ${date}.`,
    ),
    acquise && h('span.acquise', {}, 'acquise ✅'),
  )
}

function bilanDuSujet(sujet: Sujet) {
  const reponses = reponsesDu(sujet.id)
  const jouables = sujet.questions.filter(estJouable)
  const ratees = questionsRatees(jouables, reponses)

  function reviser() {
    const nombre = sujet.recompenses.questions_par_partie
    const choisies = questionsAReviser(ratees, nombre)
    const autres = jouables.filter((q) => !choisies.includes(q))
    jouer(sujet, [...choisies, ...choisirQuestions(autres, nombre - choisies.length, reponses)])
  }

  return h(
    'section.bilan',
    {},
    h('h2', {}, sujet.theme),
    h('p', {}, `Parties jouées : ${partiesDu(sujet.id)}`),
    jauge('Bonnes réponses', taux(reponses), 'var(--encre)'),
    ...sujet.groupes.map((g) => jauge(g.nom, tauxDuGroupe(jouables, reponses, g.id), g.couleur)),
    h('h3', {}, 'Questions les plus ratées'),
    ratees.length
      ? h('ol.ratees', {}, ...ratees.map((b) => ligneRatee(b, sujet)))
      : h('p.aide', {}, 'Aucune erreur pour le moment.'),
    ratees.length > 0 && h('button.gros', { type: 'button', onclick: reviser }, 'Réviser ses erreurs'),
  )
}

export function ecranProgres(sujets: Sujet[]) {
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Ses progrès'),
    estModeTest() && h('p.aide', {}, 'Ce sont les réponses du mode test, pas les vraies.'),
    ...sujets.map(bilanDuSujet),
  )
}
