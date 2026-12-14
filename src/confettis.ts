import { h } from './dom.ts'

const COULEURS = ['#ff7a5c', '#ffc83d', '#3fae84', '#0e6377', '#8ed1e0']

interface Morceau {
  x: number
  y: number
  vx: number
  vy: number
  taille: number
  angle: number
  rotation: number
  couleur: string
  /** Moment du départ, en secondes */
  depart: number
  /** Force qui tire vers le bas */
  chute: number
}

/** Pluie de confettis par-dessus l'écran, sans gêner les boutons. */
export function confettis() {
  lancer(
    Array.from({ length: 110 }, (_, i) => ({
      x: innerWidth / 2,
      y: innerHeight * 0.45,
      vx: (Math.random() - 0.5) * innerWidth * 1.6,
      vy: -innerHeight * (0.4 + Math.random() * 0.8),
      taille: 7 + Math.random() * 7,
      angle: Math.random() * 6,
      rotation: (Math.random() - 0.5) * 14,
      couleur: COULEURS[i % COULEURS.length],
      depart: 0,
      chute: 0.75,
    })),
    2600,
  )
}

/** Feu d'artifice : des bouquets ronds, l'un après l'autre. */
export function feuDArtifice() {
  const bouquets = [[0.5, 0.25], [0.22, 0.35], [0.78, 0.3], [0.35, 0.18], [0.68, 0.16], [0.5, 0.34]]
  lancer(
    bouquets.flatMap(([bx, by], b) =>
      Array.from({ length: 44 }, (_, i) => {
        const angle = (i / 22) * Math.PI * 2
        const force = innerWidth * (i < 22 ? 0.75 : 0.42)
        return {
          x: innerWidth * bx,
          y: innerHeight * by,
          vx: Math.cos(angle) * force,
          vy: Math.sin(angle) * force,
          taille: 8,
          angle,
          rotation: 3,
          couleur: COULEURS[(b + (i < 22 ? 0 : 2)) % COULEURS.length],
          depart: b * 0.45,
          chute: 0.05,
        }
      }),
    ),
    4200,
  )
}

function lancer(morceaux: Morceau[], duree: number) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const toile = h<HTMLCanvasElement>('canvas.confettis', { 'aria-hidden': 'true' })
  const echelle = Math.min(devicePixelRatio, 2)
  const largeur = innerWidth
  const hauteur = innerHeight
  toile.width = largeur * echelle
  toile.height = hauteur * echelle
  const dessin = toile.getContext('2d')
  if (!dessin) return
  document.body.append(toile)

  const debut = performance.now()
  function image(maintenant: number) {
    const t = Math.max(0, maintenant - debut)
    if (t > duree) return toile.remove()
    dessin!.setTransform(echelle, 0, 0, echelle, 0, 0)
    dessin!.clearRect(0, 0, largeur, hauteur)
    for (const m of morceaux) {
      const s = t / 1000 - m.depart
      if (s < 0) continue
      // Un bouquet de feu d'artifice s'éteint avant la fin des autres.
      dessin!.globalAlpha = Math.max(0, Math.min(1, (duree - t) / 600, m.chute < 0.1 ? (1.9 - s) / 0.6 : 1))
      dessin!.save()
      dessin!.translate(m.x + (m.vx * s) / (1 + s), m.y + (m.chute < 0.1 ? (m.vy * s) / (1 + s) : m.vy * s) + hauteur * m.chute * s * s)
      dessin!.rotate(m.angle + m.rotation * s)
      dessin!.fillStyle = m.couleur
      dessin!.fillRect(-m.taille / 2, -m.taille / 3, m.taille, m.taille * 0.66)
      dessin!.restore()
    }
    requestAnimationFrame(image)
  }
  requestAnimationFrame(image)
}
