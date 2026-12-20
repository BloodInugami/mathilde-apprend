import { h } from './dom.ts'

/** Tiflamme, la mascotte, mi-crocodile mi-dragon. Dessinée en morceaux, pour changer d'expression sans tout refaire. */
export type Humeur = 'bonjour' | 'bravo' | 'courage'

const VERT = '#2fb38a'
const VERT_FONCE = '#1b8a69'
const CREME = '#ffedb3'
const ORANGE = '#ff9f43'
const NUIT = '#12303b'

const CILS = `
  <path d="M84 46c-6-3-11-8-13-15M94 38c-3-5-5-11-4-18M106 35c0-6 1-12 4-17M152 41c3-5 7-9 12-11M159 49c5-3 10-5 16-5" fill="none" stroke="${NUIT}" stroke-width="5"/>`

const YEUX_OUVERTS = `
  <g class="yeux">
    <ellipse cx="144" cy="60" rx="17" ry="21" fill="#fff"/><ellipse cx="147" cy="62" rx="11" ry="15" fill="${NUIT}"/>
    <circle cx="151" cy="55" r="4.500" fill="#fff"/><circle cx="144" cy="69" r="2.500" fill="#fff"/>
    <ellipse cx="103" cy="62" rx="22" ry="26" fill="#fff"/><ellipse cx="107" cy="64" rx="14.500" ry="19" fill="${NUIT}"/>
    <circle cx="112" cy="55" r="6" fill="#fff"/><circle cx="102" cy="74" r="3.500" fill="#fff"/>
  </g>${CILS}`

const YEUX_RIEURS = `
  <path d="M84 68c6-22 34-22 40 0M134 64c4-17 24-17 29 0" fill="none" stroke="${NUIT}" stroke-width="7"/>
  <path d="m85 57-12-7M93 48l-6-11M105 44l1-12M158 51l8-8M163 58l11-4" stroke="${NUIT}" stroke-width="5"/>`

const DENTS = `
  <path d="M96 119h14l-7 13zM122 119h14l-7 13zM148 118h14l-7 13zM174 117h14l-7 13zM198 114h12l-5 12z" fill="#fff" stroke="#fff" stroke-width="3"/>`

const GRANDE_BOUCHE = `
  <path d="M64 112c4 48 42 72 88 68 38-3 64-26 66-66z" fill="${VERT_FONCE}"/>
  <path d="M76 114c8 36 40 54 76 51 30-3 50-20 54-51z" fill="#7a2335"/>
  <path d="M104 150c16-18 54-20 78-4-8 12-20 18-32 19-18 1-34-5-46-15z" fill="#ff7a6b"/>`

const SOURIRE = `
  <path d="M62 110c6 36 44 48 92 46 38-2 64-14 66-44z" fill="${VERT_FONCE}"/>
  <path d="M74 114c10 22 40 28 78 27 30-1 50-8 58-25z" fill="#7a2335"/>`

const corps = `
  <path d="M62 130c-12 36-20 74-18 130h112c2-50-6-84-18-116z" fill="${VERT}"/>
  <path d="M84 150c-8 34-10 70-8 110h60c2-40-2-76-10-106z" fill="${CREME}"/>
  <path d="M79 190c16 6 38 6 53 0M76 214c18 6 42 6 59 0M76 238c18 6 42 6 60 0" fill="none" stroke="#f0c978" stroke-width="4"/>`

const ailes = `
  <g fill="#58c4dd" stroke="#2b93ae" stroke-width="4">
    <path d="M60 206C42 158 6 136-40 140c12 14 14 26 8 42 18-4 28 4 30 20 16-8 30 0 34 16z"/>
    <path d="M142 206c18-48 54-70 100-66-12 14-14 26-8 42-18-4-28 4-30 20-16-8-30 0-34 16z"/>
    <path d="M56 204C36 178 8 156-32 144M54 208C38 196 20 186-28 180M146 204c20-26 48-48 88-60M148 208c16-12 34-22 82-28" fill="none"/>
  </g>`

const tete = (humeur: Humeur, bonnet = false) => `
  <path d="M70 46C48 36 38 14 46-8c12 16 28 24 50 32z" fill="${CREME}"/>
  <path d="M124 30c-4-16 4-32 20-40-2 14 4 26 12 38z" fill="${CREME}"/>
  <path d="M51 10c5-1 9-4 12-8M58 26c7-2 12-6 16-11M127 6c5 1 10 0 14-2M124 18c8 2 14 1 20-2" fill="none" stroke="#e9bd62" stroke-width="4"/>
  <path d="M60 70C36 58 16 62 2 76c14 2 18 10 12 22 14-2 20 6 16 20 12-4 20 2 20 14 12-4 20-12 24-22z" fill="${ORANGE}"/>
  <path d="M58 84C40 74 22 72 8 77M56 92c-14-2-28 0-38 5M58 102c-10 2-18 8-24 14" fill="none" stroke="#e07a1c" stroke-width="4"/>
  ${humeur === 'courage' ? SOURIRE : GRANDE_BOUCHE}
  ${DENTS}
  <circle cx="102" cy="54" r="33" fill="${VERT}"/><circle cx="145" cy="54" r="27" fill="${VERT}"/>
  <path d="M50 88c-2-28 18-46 48-48h44c14 4 22 16 28 28 12 6 24-2 38 0 20 3 30 18 26 34-3 14-14 18-28 18-34 2-92 4-128 2-18-2-28-14-28-34z" fill="${VERT}"/>
  <path d="M58 116c30 10 110 6 154 0" fill="none" stroke="${VERT_FONCE}" stroke-width="4"/>
  <path d="M190 72c4-10 24-10 28 2z" fill="${VERT}" stroke="${VERT}" stroke-width="4"/>
  <ellipse cx="208" cy="80" rx="6" ry="4.500" fill="${VERT_FONCE}"/><ellipse cx="226" cy="84" rx="3.500" ry="4" fill="${VERT_FONCE}"/>
  <g fill="${VERT_FONCE}" opacity=".55"><circle cx="66" cy="86" r="5"/><circle cx="78" cy="98" r="4"/><circle cx="64" cy="101" r="3.500"/><circle cx="168" cy="88" r="4"/><circle cx="180" cy="96" r="3"/><circle cx="165" cy="100" r="3"/></g>
  ${bonnet ? BONNET : ''}
  ${humeur === 'bravo' ? YEUX_RIEURS : YEUX_OUVERTS}`

/** Le bonnet de père Noël, posé entre les cornes et retombant à droite */
const BONNET = `
  <path d="M70 28C78-6 112-22 148-14c22 5 36 18 44 36-10-6-18-6-24-2-6-12-16-18-28-18 4 8 6 18 6 28z" fill="#e8413c" stroke="#a81e22" stroke-width="4"/>
  <path d="M84 8c14-14 36-18 54-12" fill="none" stroke="#ff7a6b" stroke-width="5"/>
  <circle cx="192" cy="28" r="14" fill="#fff" stroke="#d6e2ee" stroke-width="3"/>
  <path d="M60 30c22-12 76-14 104-2 4 2 4 14-2 16-30-10-74-8-100 4-6-2-8-14-2-18z" fill="#fff" stroke="#d6e2ee" stroke-width="3"/>`

const main = (x: number, y: number) => `
  <g transform="translate(${x} ${y})">
    <path d="M0 10C0-8 50-8 50 10v18a8 8 0 0 1-16 2 8.500 8.500 0 0 1-18 0 8 8 0 0 1-16-2z" fill="${VERT}" stroke="${VERT_FONCE}" stroke-width="4"/>
    <path d="M17 28V16M34 28V16" stroke="${VERT_FONCE}" stroke-width="4"/>
    <path d="M4 31h8l-4 9zM21 33h8l-4 9zM38 31h8l-4 9z" fill="${CREME}" stroke="${CREME}" stroke-width="2"/>
  </g>`

const dessiner = (viewBox: string, contenu: string) =>
  `<svg viewBox="${viewBox}" aria-hidden="true"><g stroke-linejoin="round" stroke-linecap="round">${contenu}</g></svg>`

// Le même tracé deux fois : un contour très épais, puis un plus fin, arrondissent les pointes.
const FORME_ETOILE = 'M160 190L210 234L295 253L241 309L243 379L160 355L77 379L79 309L25 253L110 234z'
const ETOILE = `
  <path d="${FORME_ETOILE}" fill="#e59a12" stroke="#e59a12" stroke-width="34"/>
  <path d="${FORME_ETOILE}" fill="#ffd042" stroke="#ffd042" stroke-width="24"/>
  <path d="M148 208c-7 9-11 17-15 27" fill="none" stroke="#fff3bf" stroke-width="9"/>`

/** Le grand bouton de l'accueil : la mascotte derrière son étoile. */
export const svgAccueil = (bonnet = false) =>
  dessiner(
    '0 0 320 408',
    `<g transform="translate(58 18)"><g transform="translate(0 -52)">${ailes}</g>${corps}<g class="tete">${tete('bonjour', bonnet)}</g></g>
    <g transform="translate(0 8)">${ETOILE}</g>${main(40, 226)}${main(230, 226)}`,
  )

export const svgTete = (humeur: Humeur) => dessiner('-4 -14 246 210', corps + tete(humeur))

function depuis(svg: string, classe: string) {
  const el = h(`span.${classe}`)
  el.innerHTML = svg
  return el
}

export const mascotte = (humeur: Humeur) => depuis(svgTete(humeur), 'mascotte')
export const mascotteAccueil = (bonnet = false) => depuis(svgAccueil(bonnet), 'mascotte-accueil')
