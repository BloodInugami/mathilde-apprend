import { dessin } from '../dessins.ts'
import { h, riche } from '../dom.ts'
import { choisirLangue } from '../langue.ts'
import { boutonLire } from '../parole.ts'
import { majuscule, queDesEmojis } from '../texte.ts'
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
  mots: ['Les mots', '🔤'],
  astuce: ["L'astuce", '💡'],
  doubles: ['Les doubles', '👯'],
  qui: ['Qui fait quoi ?', '✨'],
  heros: ['Les héros', '🛡️'],
}
const PRINCIPALES = ['lieu', 'livre', 'fete', 'symbole']

/** « {red} = rouge, {blue} = bleu » : une ligne par mot. Les autres textes restent d'un bloc. */
function lignes(texte: string) {
  const bouts = texte.split(', ')
  return bouts.length > 2 && bouts.every((b) => b.includes('=')) ? bouts : [majuscule(texte)]
}

function rubrique(cle: string, texte: string) {
  const [titre, emoji] = RUBRIQUES[cle] ?? [majuscule(cle), '📌']
  // Un dessin seulement pour les rubriques qui nomment une seule chose
  const image = ['lieu', 'livre', 'symbole'].includes(cle) ? dessin(texte) : undefined
  return h(
    'div.rubrique',
    {},
    h('div.vignette', { 'aria-hidden': 'true' }, image ?? emoji),
    h('div.texte', {}, h('h3', {}, titre), ...lignes(texte).map((l) => h('p', {}, ...riche(l)))),
    boutonLire(`${titre} : ${texte}`),
  )
}

function carte(groupe: Groupe) {
  // Un symbole qui n'est qu'un emoji va dans le titre : il n'y a rien à en dire.
  const emoji = queDesEmojis(groupe.symbole)
  const tout: Record<string, string> = emoji ? groupe.fiche : { ...groupe.fiche, symbole: groupe.symbole }
  const principales = PRINCIPALES.filter((cle) => tout[cle])
  const autres = Object.keys(tout).filter((cle) => !PRINCIPALES.includes(cle))
  return h(
    'section.fiche',
    { style: `--g: ${groupe.couleur}` },
    h('h2', {}, emoji ? `${groupe.symbole} ${groupe.nom}` : groupe.nom),
    ...principales.map((cle) => rubrique(cle, tout[cle])),
    ...(principales.length && autres.length
      ? [h('details', {}, h('summary', {}, 'Encore plus'), ...autres.map((cle) => rubrique(cle, tout[cle])))]
      : autres.map((cle) => rubrique(cle, tout[cle]))),
  )
}

export function ecranFiches(sujet: Sujet) {
  choisirLangue(sujet.langue_etrangere)
  return h('div.fiches', {}, h('h1', {}, 'Je révise'), ...sujet.groupes.map(carte))
}
