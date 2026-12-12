import { h } from './dom.ts'

const COULEURS = ['#b8175a', '#ffd23f', '#0f7553', '#4a7bd0', '#f2702b', '#ff8fb8']
const DUREE = 2600

/** Pluie de confettis par-dessus l'écran, sans gêner les boutons. */
export function confettis() {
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

  const morceaux = Array.from({ length: 110 }, (_, i) => ({
    x: largeur / 2,
    y: hauteur * 0.45,
    vx: (Math.random() - 0.5) * largeur * 1.6,
    vy: -hauteur * (0.4 + Math.random() * 0.8),
    taille: 7 + Math.random() * 7,
    angle: Math.random() * 6,
    rotation: (Math.random() - 0.5) * 14,
    couleur: COULEURS[i % COULEURS.length],
  }))

  const debut = performance.now()
  function image(maintenant: number) {
    const t = Math.max(0, maintenant - debut)
    if (t > DUREE) return toile.remove()
    const s = t / 1000
    dessin!.setTransform(echelle, 0, 0, echelle, 0, 0)
    dessin!.clearRect(0, 0, largeur, hauteur)
    dessin!.globalAlpha = Math.min(1, (DUREE - t) / 600)
    for (const m of morceaux) {
      dessin!.save()
      dessin!.translate(m.x + (m.vx * s) / (1 + s), m.y + m.vy * s + hauteur * 0.75 * s * s)
      dessin!.rotate(m.angle + m.rotation * s)
      dessin!.fillStyle = m.couleur
      dessin!.fillRect(-m.taille / 2, -m.taille / 3, m.taille, m.taille * 0.66)
      dessin!.restore()
    }
    requestAnimationFrame(image)
  }
  requestAnimationFrame(image)
}
