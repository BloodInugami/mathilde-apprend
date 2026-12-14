import { langueEtrangere } from './langue.ts'
import { morceaux } from './texte.ts'

type Enfant = Node | string | false | null | undefined
type Attributs = Record<string, unknown>

/** Crée un élément : h('button.gros', { onclick }, 'Jouer') */
export function h<T extends HTMLElement = HTMLElement>(
  selecteur: string,
  attributs: Attributs = {},
  ...enfants: Enfant[]
): T {
  const [balise, ...classes] = selecteur.split('.')
  const el = document.createElement(balise) as T
  if (classes.length) el.className = classes.join(' ')
  for (const [nom, valeur] of Object.entries(attributs)) {
    if (valeur === undefined || valeur === false) continue
    if (nom.startsWith('on')) el.addEventListener(nom.slice(2), valeur as EventListener)
    else el.setAttribute(nom, valeur === true ? '' : String(valeur))
  }
  el.append(...enfants.filter((e): e is Node | string => e !== false && e != null))
  return el
}

/** Relance une animation CSS en remettant la classe. */
export function animer(el: HTMLElement, classe: string) {
  el.classList.remove(classe)
  void el.offsetWidth
  el.classList.add(classe)
}

/** Texte d'un sujet : les mots entre accolades sont en couleur, et `trou` prend la place de ___. */
export function riche(texte: string, trou?: Node): Node[] {
  // Ni « ! » tout seul au début d'une ligne, ni calcul coupé en deux
  const colle = texte.replace(/ (?=[»:;!?])/g, '\u00a0').replace(/« /g, '«\u00a0').replace(/(\d) \+ (?=\d)/g, '$1\u00a0+\u00a0')
  return morceaux(colle).map((m) => {
    const [avant, apres] = m.texte.split(/_{2,}/)
    const contenu = trou && apres !== undefined ? [avant, trou, apres] : [m.texte]
    return m.etranger ? h('b.etranger', { lang: langueEtrangere() }, ...contenu) : h('span', {}, ...contenu)
  })
}
