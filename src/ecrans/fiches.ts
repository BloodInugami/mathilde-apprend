import { dessin } from '../dessins.ts'
import { h, majuscule } from '../dom.ts'
import { boutonLire } from '../parole.ts'
import type { Groupe, Sujet } from '../types.ts'

/** Titre et emoji (si aucun dessin ne correspond) des rubriques connues. Les autres s'affichent aussi. */
const RUBRIQUES: Record<string, [string, string]> = {
  lieu: ['Le lieu', '🏠'],
  livre: ['Le livre', '📖'],
  fete: ['La fête', '🎉'],
  symbole: ['Le symbole', '🔷'],
  dieu: ['Dieu', '✨'],
  personnage: ['Le personnage', '👤'],
  objets: ['Les objets', '🔎'],
  ou: ['Où ?', '🌍'],
  familles: ['Les familles', '👪'],
}
const PRINCIPALES = ['lieu', 'livre', 'fete', 'symbole']

function rubrique(cle: string, texte: string) {
  const [titre, emoji] = RUBRIQUES[cle] ?? [majuscule(cle), '📌']
  // Un dessin seulement pour les rubriques qui nomment une seule chose
  const image = ['lieu', 'livre', 'symbole'].includes(cle) ? dessin(texte) : undefined
  return h(
    'div.rubrique',
    {},
    h('div.vignette', { 'aria-hidden': 'true' }, image ?? emoji),
    h('div.texte', {}, h('h3', {}, titre), h('p', {}, majuscule(texte))),
    boutonLire(`${titre} : ${texte}`),
  )
}

function carte(groupe: Groupe) {
  const tout: Record<string, string> = { ...groupe.fiche, symbole: groupe.symbole }
  const autres = Object.keys(tout).filter((cle) => !PRINCIPALES.includes(cle))
  return h(
    'section.fiche',
    { style: `--g: ${groupe.couleur}` },
    h('h2', {}, groupe.nom),
    ...PRINCIPALES.filter((cle) => tout[cle]).map((cle) => rubrique(cle, tout[cle])),
    autres.length > 0 &&
      h('details', {}, h('summary', {}, 'Encore plus'), ...autres.map((cle) => rubrique(cle, tout[cle]))),
  )
}

export function ecranFiches(sujet: Sujet) {
  return h('div.fiches', {}, h('h1', {}, 'Je révise'), ...sujet.groupes.map(carte))
}
