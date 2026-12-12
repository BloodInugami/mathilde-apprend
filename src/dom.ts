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

export function majuscule(texte: string) {
  return texte.charAt(0).toUpperCase() + texte.slice(1)
}
