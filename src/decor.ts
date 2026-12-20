import { h } from './dom.ts'

const ARC = ['#ff7a6b', '#ffab5e', '#ffd95a', '#5fcf9a', '#55bfe0', '#6f8fe8']
const ETOILE = 'm0-10 2.900 6.300 6.900.800-5.100 4.700 1.400 6.800L0 5.200l-6.100 3.400 1.400-6.800-5.100-4.700 6.900-.800z'
const NUAGE = 'M22 50a18 18 0 0 1 2-36 26 26 0 0 1 48-4 20 20 0 0 1 30 14 14 14 0 0 1-2 26z'

// x, y, taille, retard du scintillement
const ETOILES = [
  [28, 98, 1.2, 0], [72, 108, 0.7, 0.7], [362, 100, 1.3, 1.4], [320, 106, 0.7, 2], [14, 176, 0.8, 1.7], [378, 178, 0.9, 0.4],
  [26, 362, 0.8, 1.1], [364, 356, 1, 0.2], [336, 386, 0.6, 1.5],
]

/** Le ciel de l'accueil, purement décoratif : arc-en-ciel le jour, ou soir de Noël sous la neige. */
export function decor(noel = false) {
  if (noel) return decorNoel()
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

/** Un sapin enneigé avec ses boules, le pied en (x, y) */
function sapin(x: number, y: number, t: number) {
  const boules = [
    [-10, -22, '#ff6b6b'], [9, -30, '#ffd042'], [-4, -44, '#6fc3ff'], [12, -12, '#ffd042'], [-14, -8, '#6fc3ff'], [3, -58, '#ff6b6b'],
  ]
  return `<g transform="translate(${x} ${y}) scale(${t})">
    <path d="M-4 0h8v8h-8z" fill="#6b3f1c"/>
    <path d="M0-80 22-40h-9l17 28h-10l14 12h-68l14-12h-10l17-28h-9z" fill="#1f6f4f" stroke="#164f3a" stroke-width="2" stroke-linejoin="round"/>
    <path d="M0-80l9 18c-5 3-13 3-18 0zM-13-40c8 4 18 4 26 0l4 6c-10 4-24 4-34 0zM-20-12c12 5 28 5 40 0l4 6c-14 5-34 5-48 0z" fill="#f4f8ff"/>
    ${boules.map(([bx, by, c]) => `<circle cx="${bx}" cy="${by}" r="3.200" fill="${c}"/>`).join('')}
    <path transform="translate(0 -84) scale(.7)" d="${ETOILE}" fill="#ffd042"/>
  </g>`
}

/** Un flocon qui tombe : position, taille, durée et retard au hasard, mais toujours les mêmes. */
const FLOCONS = Array.from({ length: 36 }, (_, i) => {
  const r = (n: number) => ((Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1 + 1) % 1
  return { x: r(1) * 100, t: 3 + r(2) * 5, duree: 7 + r(3) * 8, retard: -r(4) * 15, derive: (r(5) - 0.5) * 40 }
})

function decorNoel() {
  const el = h('div.decor.decor-noel', { 'aria-hidden': 'true' })
  const etoiles = ETOILES.map(
    ([x, y, t, d]) => `<g transform="translate(${x} ${y}) scale(${t * 0.8})"><path class="etoile-ciel" style="animation-delay: ${d}s" d="${ETOILE}"/></g>`,
  ).join('')
  const points = [[60, 60], [120, 30], [250, 50], [300, 150], [90, 150], [200, 20], [350, 240], [40, 250], [180, 110]]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600"/>`)
    .join('')
  const flocons = FLOCONS.map(
    (f) =>
      `<i style="left: ${f.x.toFixed(1)}%; width: ${f.t.toFixed(1)}px; height: ${f.t.toFixed(1)}px; animation-duration: ${f.duree.toFixed(1)}s; animation-delay: ${f.retard.toFixed(1)}s; --derive: ${f.derive.toFixed(0)}px"></i>`,
  ).join('')
  el.innerHTML = `
    <svg class="ciel" viewBox="0 0 390 420">
      <g fill="#fff6d6" opacity=".8">${points}</g>
      <g fill="#ffe9a0" stroke="#ffe9a0" stroke-width="3" stroke-linejoin="round">${etoiles}</g>
      <mask id="croissant-lune"><circle cx="352" cy="128" r="20" fill="#fff"/><circle cx="362" cy="121" r="18" fill="#000"/></mask>
      <circle cx="352" cy="128" r="20" fill="#fff3c4" mask="url(#croissant-lune)"/>
    </svg>
    <div class="flocons">${flocons}</div>
    <svg class="collines" viewBox="0 0 390 150" preserveAspectRatio="xMidYMax slice">
      <path d="M0 62C70 14 150 14 220 52s120 30 170 2v96H0z" fill="#dfe8f7"/>
      ${sapin(36, 62, 0.62)}${sapin(70, 50, 0.48)}${sapin(330, 64, 0.66)}${sapin(362, 74, 0.5)}
      <path d="M0 100c90-50 180-30 250-10s100 10 140-14v74H0z" fill="#f7faff"/>
      <path d="M40 96c40-14 90-20 140-14" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
    </svg>`
  return el
}
