import { h } from './dom.ts'

const ARC = ['#ff7a6b', '#ffab5e', '#ffd95a', '#5fcf9a', '#55bfe0', '#6f8fe8']
const ETOILE = 'm0-10 2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L0 5.200l-6.100 3.400 1.400-6.800-5.100-4.700 6.900-.800z'
const NUAGE = 'M22 50a18 18 0 0 1 2-36 26 26 0 0 1 48-4 20 20 0 0 1 30 14 14 14 0 0 1-2 26z'

// x, y, taille, retard du scintillement
const ETOILES = [
  [28, 98, 1.2, 0], [72, 108, 0.7, 0.7], [362, 100, 1.3, 1.4], [320, 106, 0.7, 2], [14, 176, 0.8, 1.7], [378, 178, 0.9, 0.4],
  [26, 362, 0.8, 1.1], [364, 356, 1, 0.2], [336, 386, 0.6, 1.5],
]

/** Le ciel de l'accueil : arc-en-ciel, étoiles, nuages et collines. Purement décoratif. */
export function decor() {
  const el = h('div.decor', { 'aria-hidden': 'true' })
  const arcs = ARC.map((c, i) => {
    const rayon = 190 - i * 12
    return `<path d="M${195 - rayon} 296a${rayon} ${rayon} 0 0 1 ${2 * rayon} 0" stroke="${c}"/>`
  }).join('')
  const etoiles = ETOILES.map(
    ([x, y, t, d]) => `<g transform="translate(${x} ${y}) scale(${t})"><path class="etoile-ciel" style="animation-delay: ${d}s" d="${ETOILE}"/></g>`,
  ).join('')
  el.innerHTML = `
    <svg class="ciel" viewBox="0 0 390 420">
      <g fill="none" stroke-width="12.500">${arcs}</g>
      <g fill="#fff"><path transform="translate(-26 262) scale(1.05)" d="${NUAGE}"/><path transform="translate(288 262) scale(1.05)" d="${NUAGE}"/><path transform="translate(330 128) scale(.42)" d="${NUAGE}" opacity=".9"/><path transform="translate(16 122) scale(.4)" d="${NUAGE}" opacity=".9"/></g>
      <g fill="#ffc83d" stroke="#ffc83d" stroke-width="3" stroke-linejoin="round">${etoiles}</g>
    </svg>
    <svg class="collines" viewBox="0 0 390 150" preserveAspectRatio="none">
      <path d="M0 60C70 10 150 10 220 50s120 30 170 0v100H0z" fill="#a9e0b8"/><path d="M0 100c90-50 180-30 250-10s100 10 140-14v74H0z" fill="#7fcf9c"/>
    </svg>`
  return el
}
