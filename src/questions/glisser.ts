/** Distance en pixels à partir de laquelle un toucher devient un glisser */
const SEUIL = 8

interface Gestes {
  /** Toucher simple, au doigt ou au clavier */
  toucher(): void
  /** Le doigt commence à glisser */
  debut?(): void
  bouger?(e: PointerEvent): void
  /** Fin du glisser. `sous` trouve l'élément qui est sous le doigt. */
  lacher(sous: (selecteur: string) => HTMLElement | undefined): void
  /** Glisser interrompu par le téléphone */
  annuler?(): void
  /** Vrai : l'élément ne suit pas le doigt */
  fixe?: boolean
}

/** Rend un bouton utilisable au choix en touchant ou en glissant. Il lui faut `touch-action: none`. */
export function glissable(el: HTMLElement, { toucher, debut, bouger, lacher, annuler, fixe }: Gestes) {
  let depart: { x: number; y: number } | undefined
  let glisse = false
  let dejaFait = false

  function reposer() {
    depart = undefined
    glisse = false
    el.style.translate = ''
    el.classList.remove('glisse')
  }

  el.addEventListener('pointerdown', (e) => {
    reposer()
    dejaFait = false
    depart = { x: e.clientX, y: e.clientY }
    el.setPointerCapture(e.pointerId)
  })
  el.addEventListener('pointermove', (e) => {
    if (!depart) return
    const dx = e.clientX - depart.x
    const dy = e.clientY - depart.y
    if (!glisse) {
      if (Math.hypot(dx, dy) < SEUIL) return
      glisse = true
      debut?.()
      if (!fixe) el.classList.add('glisse')
    }
    if (!fixe) el.style.translate = `${dx}px ${dy}px`
    bouger?.(e)
  })
  el.addEventListener('pointerup', (e) => {
    if (!depart) return
    const glissait = glisse
    const dessous = glissait ? document.elementsFromPoint(e.clientX, e.clientY).filter((d) => !el.contains(d)) : []
    reposer()
    // Juste après un glisser, Chrome avale le clic du toucher suivant : on agit donc ici, et pas au clic.
    dejaFait = true
    if (!glissait) return toucher()
    lacher((selecteur) => dessous.map((d) => d.closest<HTMLElement>(selecteur)).find((d) => d !== null) ?? undefined)
  })
  el.addEventListener('pointercancel', () => {
    reposer()
    annuler?.()
  })
  // Le clic ne sert qu'au clavier.
  el.addEventListener('click', () => {
    if (dejaFait) dejaFait = false
    else toucher()
  })
}
