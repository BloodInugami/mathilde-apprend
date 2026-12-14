import { CASES, ENTRE_COFFRES, type NomDecor } from './aventure.ts'

// La carte de l'aventure, dessinée en SVG. Le sentier monte : départ en bas, grand trésor en haut.

export const LARGEUR = 360
const PAS = 62
const BAS = 130
export const HAUTEUR = 200 + CASES * PAS + BAS

/** Milieu de la case numéro i (0 est le départ). Marche aussi entre deux cases. */
export const pointDe = (i: number) => ({
  x: 180 + 106 * Math.sin((i * 2 * Math.PI) / 9),
  y: HAUTEUR - BAS - i * PAS,
})

/** Le sentier entre deux cases, en petits traits */
function trace(de: number, a: number) {
  const points: string[] = []
  for (let i = de; i <= a + 0.001; i += 0.125) {
    const { x, y } = pointDe(i)
    points.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `M${points.join('L')}`
}

const feuille = (angle: number, long: number, couleur: string) =>
  `<path transform="rotate(${angle})" d="M0 0C${long * 0.3} ${-long * 0.26} ${long * 0.8} ${-long * 0.2} ${long} ${long * 0.16}C${long * 0.7} ${long * 0.06} ${long * 0.3} ${long * 0.1} 0 0z" fill="${couleur}"/>`

/** Chaque dessin est posé sur le point (0, 0), au milieu de son bas. */
const DESSINS = {
  palmier: () => `
    <ellipse cy="2" rx="26" ry="6" fill="#0003"/>
    <path d="M-9 2C-4-40-2-70 12-104l11 4C10-66 8-36 10 2z" fill="#b5793f"/>
    <path d="M-7-18l17 3M-4-40l14 3M-1-62l13 3M5-82l13 4" stroke="#8d5828" stroke-width="3"/>
    <g transform="translate(17 -102)">${[-200, -160, 20, -20].map((a) => feuille(a, 62, '#2c9a58')).join('')}${[-115, -65].map((a) => feuille(a, 54, '#46b96f')).join('')}
    <circle cx="-6" cy="5" r="7" fill="#8a5a2c"/><circle cx="7" cy="6" r="7" fill="#9c6a37"/></g>`,
  arbre: () => `
    <ellipse cy="2" rx="34" ry="7" fill="#0003"/>
    <path d="M-12 2c4-30 4-50 0-78h24c-4 28-4 48 0 78 6 2 10 2 14 0v4h-52v-4c4 2 8 2 14 0z" fill="#a0693a"/>
    <path d="M-60-78c-14-28 12-48 30-42 4-26 52-28 60-2 24-8 44 18 30 42-10 18-34 16-44 8-12 12-36 12-46 0-10 8-24 6-30-6z" fill="#2f9f5b"/>
    <path d="M-40-92c-2-14 12-22 24-16 4-14 30-16 36-2 12-4 24 6 20 18" fill="none" stroke="#5cc684" stroke-width="7"/>`,
  fougere: () => `
    ${[-168, -142, -38, -12].map((a) => feuille(a, 42, '#3bab63')).join('')}${[-115, -90, -65].map((a) => feuille(a, 46, '#62c886')).join('')}`,
  buisson: () => `
    <path d="M-44 2c-12-18 4-32 18-28 4-18 34-20 40-2 16-6 34 12 24 30z" fill="#3fae6a"/>
    <path d="M-24-10c0-8 8-12 14-8M8-12c2-8 10-10 16-6" fill="none" stroke="#74d194" stroke-width="5"/>`,
  liane: () => `
    <path d="M0-150C16-110-14-80 2-46c8 18-2 30-4 46" fill="none" stroke="#2b8b50" stroke-width="5"/>
    ${[[4, -126, 20], [-2, -100, 160], [-4, -72, 20], [2, -46, 165], [4, -22, 25], [-2, -2, 90]].map(([x, y, a]) => `<g transform="translate(${x} ${y})">${feuille(a, 22, '#4dbd74')}</g>`).join('')}
    <g transform="translate(6 -88)"><circle r="6" fill="#ff8fb5"/><circle r="2.500" fill="#ffd95a"/></g>`,
  fleur: (c = '#ff7a9c') => `
    <path d="M0 0c-2-12 1-18 0-30" fill="none" stroke="#2b8b50" stroke-width="4"/>${feuille(-30, 18, '#4dbd74')}
    <g transform="translate(0 -34)">${[0, 72, 144, 216, 288].map((a) => `<ellipse transform="rotate(${a})" cy="-9" rx="6.500" ry="9" fill="${c}"/>`).join('')}<circle r="6" fill="#ffd95a"/></g>`,
  papillon: (c = '#ff9f43') => `
    <g class="vole"><g fill="${c}"><path d="M0-12C-8-34-32-32-28-14c2 8 18 10 28 4z"/><path d="M0-12C8-34 32-32 28-14 26-6 10-4 0-10z"/></g>
    <g fill="#ffd95a"><path d="M0-9C-12-8-20 4-12 8 -6 10-1 0 0-9zM0-9C12-8 20 4 12 8 6 10 1 0 0-9z"/></g>
    <path d="M0 4v-20M0-16c-2-6-5-8-8-9M0-16c2-6 5-8 8-9" stroke="#12303b" stroke-width="3" fill="none"/></g>`,
  perroquet: () => `
    <path d="M-46 0h92" stroke="#a0693a" stroke-width="8"/>
    <path d="M-6-4c-4 14-2 28-8 42 10-4 18-20 20-42z" fill="#2f7fd0"/><path d="M0-2c0 12 4 22 2 34 8-8 10-20 8-34z" fill="#ffc83d"/>
    <path d="M-18-30c0-26 34-32 38-8 2 16-4 36-18 38-12 0-20-14-20-30z" fill="#e94f4a"/>
    <path d="M-14-26C-18-8-8 4 0 2c4-10-2-24-14-28z" fill="#2f7fd0"/><path d="M-14-20c0 8 4 14 8 16 2-6-2-12-8-16z" fill="#ffc83d"/>
    <ellipse cx="10" cy="-42" rx="9" ry="8" fill="#fff"/><circle cx="12" cy="-42" r="4" fill="#12303b"/><path d="M19-46c12-2 14 10 8 16-2-6-6-8-10-8z" fill="#4a4a4a"/>
    <path d="M-4 0v5M6 0v5" stroke="#4a4a4a" stroke-width="4"/>`,
  toucan: () => `
    <path d="M-46 0h92" stroke="#a0693a" stroke-width="8"/>
    <path d="M-12-4c-8 12-10 24-18 34 14-2 24-16 26-32z" fill="#12303b"/>
    <path d="M-20-28c0-30 40-36 42-10 0 18-8 38-22 38-14 0-20-12-20-28z" fill="#20434f"/><path d="M4-46c12-4 18 4 16 16-2 10-10 12-16 6-6-8-6-18 0-22z" fill="#fff"/>
    <path d="M16-46c14-12 42-6 44 14-14-6-28-4-42-2z" fill="#ff9f43"/><path d="M48-42c6 2 11 6 12 10-5-2-9-3-13-3z" fill="#12303b"/>
    <circle cx="10" cy="-40" r="6" fill="#58c4dd"/><circle cx="10" cy="-40" r="3.500" fill="#12303b"/><path d="M-4 0v5M6 0v5" stroke="#4a4a4a" stroke-width="4"/>`,
  singe: () => `
    <path d="M22-14c26 4 30-24 16-30" fill="none" stroke="#8d5828" stroke-width="7"/>
    <path d="M-22 0c-2-30 8-40 22-40S24-30 22 0z" fill="#a8703c"/><ellipse cy="-12" rx="12" ry="13" fill="#f0c898"/>
    <circle cx="-25" cy="-56" r="9" fill="#a8703c"/><circle cx="25" cy="-56" r="9" fill="#a8703c"/><circle cx="-25" cy="-56" r="5" fill="#f0c898"/><circle cx="25" cy="-56" r="5" fill="#f0c898"/>
    <circle cy="-56" r="24" fill="#a8703c"/><path d="M0-66c8-8 20-2 18 8-2 8 2 20-18 20S-16-50-18-58c-2-10 10-16 18-8z" fill="#f0c898"/>
    <circle cx="-8" cy="-58" r="3.500" fill="#12303b"/><circle cx="8" cy="-58" r="3.500" fill="#12303b"/><path d="M-8-48c4 6 12 6 16 0" fill="none" stroke="#7a2335" stroke-width="3"/>
    <path d="M-20-28c-14-4-18-16-14-26" fill="none" stroke="#a8703c" stroke-width="8"/>
    <path d="M-12 0h-12M12 0h12" stroke="#a8703c" stroke-width="8"/>`,
  grenouille: () => `
    <ellipse cy="1" rx="26" ry="5" fill="#0002"/><path d="M-26 0c-6-14 4-20 10-14M26 0c6-14-4-20-10-14" fill="none" stroke="#3aa54f" stroke-width="9"/>
    <path d="M-20-2c-4-26 44-26 40 0-6 4-34 4-40 0z" fill="#63c94f"/><ellipse cy="-4" rx="12" ry="6" fill="#dff5b8"/>
    <circle cx="-11" cy="-25" r="8" fill="#63c94f"/><circle cx="11" cy="-25" r="8" fill="#63c94f"/><circle cx="-11" cy="-26" r="5" fill="#fff"/><circle cx="11" cy="-26" r="5" fill="#fff"/>
    <circle cx="-10" cy="-26" r="2.800" fill="#12303b"/><circle cx="12" cy="-26" r="2.800" fill="#12303b"/><path d="M-9-14c5 5 13 5 18 0" fill="none" stroke="#1f6b35" stroke-width="3"/>`,
  cascade: () => `
    <path d="M-66 6c-12-50-4-120 16-150h100c20 30 28 100 16 150z" fill="#8f9a92"/><path d="M-66 6c-10-40-6-90 4-126 14 30 18 90 22 126zM66 6c10-40 6-90-4-126-14 30-18 90-22 126z" fill="#a9b5ab"/>
    <path d="M-34-144h68c4 50 2 100 6 150h-80c4-50 2-100 6-150z" fill="#6ecbe6"/>
    <path class="coule" d="M-22-140v142M-4-140v142M14-140v142M28-138v140" stroke="#fff" stroke-width="5" opacity=".75" stroke-dasharray="26 18"/>
    <g fill="#fff"><circle cx="-34" cy="2" r="12"/><circle cx="-14" cy="6" r="14"/><circle cx="10" cy="5" r="14"/><circle cx="32" cy="2" r="12"/></g>
    <path d="M-72-138c8-16 26-16 34-6 4-10 18-8 20 0M72-138c-8-16-26-16-34-6" fill="#3fae6a"/>`,
  temple: () => `
    <ellipse cy="3" rx="96" ry="9" fill="#0002"/><path d="M-90 2v-30h180V2z" fill="#cdbb92"/><path d="M-72-28v-30H72v30z" fill="#dccba3"/><path d="M-52-58v-30H52v30z" fill="#e9dab5"/>
    <path d="M-34-88v-34h68v34z" fill="#dccba3"/><path d="M-44-122h88l-12-16h-64z" fill="#c2ae80"/>
    <path d="M-22 2v-90h44V2z" fill="#f4e8c8"/><path d="M-22-8h44M-22-20h44M-22-32h44M-22-44h44M-22-56h44M-22-68h44M-22-80h44" stroke="#cdbb92" stroke-width="3"/>
    <path d="M-11-88v-16c0-14 22-14 22 0v16z" fill="#5a4a34"/><path d="M-90-13h60M30-13h60M-72-43h42M30-43h42M-60-28v15M60-28v15M-48-58v15M48-58v15" stroke="#b5a274" stroke-width="3"/>
    <path d="M-44-122c-6 14 2 22-4 34M40-122c8 12 0 20 6 30M-88-28c-4 10 2 16-2 26M78-28c4 8-2 14 2 22" stroke="#3fae6a" stroke-width="6" fill="none"/>
    <g fill="#62c886"><circle cx="-46" cy="-104" r="6"/><circle cx="46" cy="-106" r="6"/><circle cx="-90" cy="-14" r="6"/><circle cx="80" cy="-16" r="6"/></g>`,
  colonne: () => `
    <ellipse cy="2" rx="26" ry="5" fill="#0002"/><path d="M-20 2v-9h40v9zM-14-7v-54h28v54z" fill="#e0d0a8"/><path d="M-20-61h40v-10h-40z" fill="#cdbb92"/>
    <path d="M-5-10v-48M5-10v-48" stroke="#c2ae80" stroke-width="3"/><path d="M-14-58c10 8 18 14 28 14M-14-30c8 8 20 10 28 8" stroke="#3fae6a" stroke-width="5" fill="none"/>`,
  nenuphar: () => `
    <ellipse cy="3" rx="36" ry="13" fill="#0e63772e"/><path d="M0-2 34-10C30 14-34 16-36-2-34-20 24-22 30-14z" fill="#46b96f"/><path d="M0-2-24 5M0-2-26-9M0-2 6 10" stroke="#2c9a58" stroke-width="3"/>
    <g transform="translate(-4 -8)"><path d="M0 0c-18 0-20-14-18-18 10 2 16 8 18 18zM0 0c18 0 20-14 18-18C8-16 2-10 0 0z" fill="#ffb3cd"/><path d="M0 0c-10-8-8-22 0-28 8 6 10 20 0 28z" fill="#ff8fb5"/></g>`,
  feuille_eau: () => `
    <path d="M0 0 26-7C22 11-26 12-28-2-26-15 18-17 23-10z" fill="#5cc684"/><path d="M0 0-18 4M0 0-19-7" stroke="#2c9a58" stroke-width="3"/>`,
  roseau: () => `
    <path d="M-12 2c0-30-2-50-6-72M2 2c0-36 2-60 4-88M14 2c0-26 4-40 10-56" stroke="#3a9a5c" stroke-width="5" fill="none"/>
    <path d="M-18-74v-16M6-90v-18M24-58v-14" stroke="#8d5828" stroke-width="10"/>${feuille(-120, 36, '#5cc684')}${feuille(-55, 34, '#5cc684')}`,
  libellule: () => `
    <g class="vole"><g fill="#bfeaf5" stroke="#58a9c4" stroke-width="2"><ellipse transform="rotate(20)" cx="-18" cy="-6" rx="18" ry="6"/><ellipse transform="rotate(-20)" cx="18" cy="-6" rx="18" ry="6"/><ellipse transform="rotate(-12)" cx="-16" cy="2" rx="15" ry="5"/><ellipse transform="rotate(12)" cx="16" cy="2" rx="15" ry="5"/></g>
    <path d="M0-10v36" stroke="#2f7fd0" stroke-width="6"/><circle cy="-13" r="7" fill="#2f7fd0"/><circle cx="-4" cy="-15" r="2.500" fill="#fff"/><circle cx="4" cy="-15" r="2.500" fill="#fff"/></g>`,
  tortue: () => `
    <ellipse cy="2" rx="38" ry="7" fill="#0e63772e"/><path d="M-24 0l-6 5M18 0l6 5" stroke="#8cc56a" stroke-width="9"/><path d="M24-8c6-18 24-14 22-2-2 8-12 10-22 8z" fill="#a5d97f"/><circle cx="38" cy="-13" r="2.800" fill="#12303b"/><path d="M35-6c4 1 6 0 8-2" stroke="#4d7d33" stroke-width="2.500" fill="none"/>
    <path d="M-30 0c-2-34 54-34 56 0z" fill="#4f9a58"/><path d="M-12-1c-2-10 2-16 10-16s12 6 10 16M-14-16l-8-5M10-16l8-5M-2-17v-8" stroke="#8fd08f" stroke-width="4" fill="none"/>`,
  poisson: (c = '#ff9f43') => `
    <path d="M-16-8C-4-24 18-20 26-8 18 4-4 8-16-8z" fill="${c}"/><path d="M-12-8c-8-10-14-10-18-8 4 6 4 10 0 16 6 2 12 0 18-8z" fill="${c}"/><path d="M4-18c-4 6-4 14 0 20" stroke="#fff" stroke-width="4" fill="none"/><circle cx="16" cy="-10" r="3" fill="#12303b"/>`,
}

type NomDessin = keyof typeof DESSINS
/** Dessin, x, hauteur (en cases le long du sentier), taille, couleur. Une taille négative le retourne. */
type Element = [NomDessin, number, number, number?, string?]

interface Decor {
  fond: string[]
  bordure: string
  sentier: [bord: string, dessus: string]
  elements: Element[]
}

// Le sentier passe à gauche aux hauteurs 6.75, 15.75, 24.75, et à droite à 2.25, 11.25, 20.25, 29.25.
// Les coffres sont près des cases 10, 20 et 30.
const CARTES: Record<NomDecor, Decor & { titre: string }> = {
  jungle: {
    titre: 'la jungle',
    fond: ['#8edba0', '#b9ebae', '#9fe0b6', '#c9efb4'],
    bordure: '#2f9f5b',
    sentier: ['#c99a5b', '#f3d9a0'],
    elements: [
      ['palmier', 60, 3, 1.1], ['fougere', 130, 1.3], ['singe', 90, 1.2, 0.9], ['fleur', 170, 2.2, 1, '#ff7a9c'], ['fleur', 28, 1, 0.9, '#a06be0'],
      ['papillon', 170, 4.1, 0.9], ['arbre', 290, 6.2, 1.1], ['toucan', 226, 7.6, 0.85], ['fougere', 206, 5.5, 1.1], ['fleur', 330, 5.3, 1, '#ff9f43'], ['liane', 340, 8.7, 1],
      ['perroquet', 90, 12.1, 1], ['palmier', 46, 9.3, 1], ['fougere', 120, 10.6, 1], ['fleur', 160, 11.5, 1, '#4f8fe0'], ['buisson', 300, 9.2, 0.8],
      ['cascade', 288, 14.1, 1.15], ['grenouille', 48, 14.4, 0.9], ['papillon', 220, 17, 0.9, '#c77ae8'], ['fleur', 200, 15, 0.9, '#ff7a9c'], ['palmier', 320, 17.6, -0.95],
      ['arbre', 70, 19.6, 1.05], ['singe', 130, 18.2, -0.8], ['fougere', 40, 18.1, 1], ['fleur', 100, 21.9, 1, '#ffb02e'], ['liane', 24, 22.6, 1],
      ['palmier', 270, 23.6, 1.15], ['toucan', 290, 26.2, -0.85], ['grenouille', 210, 24.3, 0.85], ['fleur', 330, 23.7, 1, '#a06be0'], ['papillon', 190, 26, 0.9], ['buisson', 316, 25.3, 0.9],
      ['perroquet', 64, 29.6, -1], ['fougere', 60, 27.5, 1.1], ['palmier', 50, 31, 0.9], ['arbre', 310, 31.6, 0.8], ['papillon', 250, 32.2, 0.8, '#ff7a9c'],
    ],
  },
  temple: {
    titre: 'le temple dans les arbres',
    fond: ['#f3dfa6', '#d9e8a8', '#f0e3b0', '#cfe6b0'],
    bordure: '#5f9f4f',
    sentier: ['#b3a27c', '#efe6cd'],
    elements: [
      ['arbre', 70, 2.6, 1.1], ['colonne', 150, 1.4, 1], ['fougere', 40, 1, 1], ['fleur', 110, 1, 1, '#e85d75'], ['papillon', 160, 4, 0.9, '#c77ae8'],
      ['temple', 254, 6, 1], ['arbre', 322, 8.2, 0.8], ['fleur', 170, 5.4, 1, '#ff9f43'], ['perroquet', 280, 4.4, -0.8],
      ['colonne', 40, 10.2, 1.1], ['colonne', 96, 10.5, 0.8], ['arbre', 76, 12, 1.1], ['toucan', 52, 14.5, 0.75], ['fougere', 140, 11.4, 1],
      ['arbre', 300, 16.2, 1.25], ['singe', 234, 15, 0.9], ['fougere', 320, 14.2, 1.1], ['fleur', 200, 16.3, 1, '#a06be0'], ['papillon', 230, 17.6, 0.9],
      ['temple', 98, 19.6, 0.85], ['buisson', 40, 18.3, 0.9], ['liane', 24, 23, 1], ['fleur', 100, 22.4, 1, '#4f8fe0'],
      ['arbre', 290, 23.8, 1.1], ['colonne', 220, 23.8, 1], ['singe', 226, 25.8, 0.75], ['perroquet', 290, 27, 1], ['fougere', 330, 25.3, 1],
      ['arbre', 60, 29.2, 1], ['grenouille', 120, 27.4, 0.9], ['colonne', 116, 31.8, 0.8], ['temple', 276, 31.8, 0.7], ['papillon', 150, 32, 0.9, '#ff7a9c'],
    ],
  },
  riviere: {
    titre: 'la rivière aux nénuphars',
    fond: ['#7fd3e6', '#9be0e8', '#86d6ea', '#a8e6e6'],
    bordure: '#3fae6a',
    sentier: ['#8d5f35', '#d9a86c'],
    elements: [
      ['nenuphar', 70, 1.4, 1.1], ['feuille_eau', 150, 1, 1], ['grenouille', 152, 2.7, 0.9], ['feuille_eau', 152, 2.5, 1.2], ['roseau', 36, 3, 1], ['poisson', 100, 3.1, 1],
      ['libellule', 104, 4.8, 1], ['nenuphar', 300, 5.3, 1.2], ['tortue', 230, 6.4, 1], ['roseau', 328, 6.7, 1.1], ['feuille_eau', 296, 7.4, 1.1], ['poisson', 220, 8, -0.9, '#e85d75'],
      ['nenuphar', 110, 10.2, 1], ['feuille_eau', 50, 11, 1.2], ['grenouille', 50, 11.2, 0.9], ['poisson', 130, 12.1, 1, '#ffc83d'], ['roseau', 34, 9, 1], ['libellule', 90, 13.2, 1],
      ['tortue', 290, 14.6, -1], ['nenuphar', 230, 15.8, 1.1], ['feuille_eau', 310, 16, 1], ['toucan', 290, 17.5, -0.85], ['roseau', 330, 13.3, 1],
      ['poisson', 70, 18.4, 1], ['nenuphar', 60, 19.6, 1.2], ['feuille_eau', 110, 21.3, 1], ['libellule', 84, 23.2, 0.9], ['roseau', 36, 21.4, 1.1],
      ['nenuphar', 290, 23.2, 1.1], ['grenouille', 226, 24.8, 0.95], ['feuille_eau', 226, 24.6, 1.3], ['poisson', 300, 25.1, -1, '#e85d75'], ['roseau', 326, 26.6, 1], ['nenuphar', 250, 26.9, 0.9],
      ['tortue', 80, 28.2, 1], ['nenuphar', 60, 30.6, 1.1], ['perroquet', 290, 32, -0.9], ['libellule', 190, 32.2, 1], ['feuille_eau', 130, 31.7, 1],
    ],
  },
}

export const titreDe = (nom: NomDecor) => CARTES[nom].titre

function poser([nom, x, i, taille = 1, couleur]: Element) {
  const y = HAUTEUR - BAS - i * PAS
  return `<g transform="translate(${x} ${y.toFixed(1)}) scale(${taille} ${Math.abs(taille)})">${DESSINS[nom](couleur as string)}</g>`
}

/** Feuillage tout le long des deux bords */
function bordures(couleur: string) {
  let d = ''
  for (let y = -20, n = 0; y < HAUTEUR + 40; y += 46, n++) {
    const r = 20 + ((n * 7) % 5) * 3
    d += `<circle cx="-6" cy="${y}" r="${r}"/><circle cx="${LARGEUR + 6}" cy="${y + 22}" r="${r}"/>`
  }
  return `<g fill="${couleur}">${d}</g>`
}

/** La rivière de la jungle, que le sentier traverse sur un pont */
function riviereEtPont() {
  const y = pointDe(13.5).y
  return `
    <path d="M-10 ${y - 40}c60-22 120 20 190 2s130-20 190 4v80c-60-20-120 16-190 2s-130-16-190 8z" fill="#6ecbe6"/>
    <path d="M10 ${y - 12}c20-8 34 8 54 0M30 ${y + 20}c20-8 34 8 54 0M250 ${y + 22}c20-8 34 8 54 0M280 ${y - 4}c18-8 30 8 50 0" fill="none" stroke="#fff" stroke-width="4" opacity=".8"/>`
}

export interface OptionsCarte {
  decor: NomDecor
  /** Dernière case atteinte : les coffres d'avant sont ouverts */
  atteinte: number
}

export function svgCarte({ decor, atteinte }: OptionsCarte) {
  const { fond, bordure, sentier, elements } = CARTES[decor]
  const bandes = fond
    .map((c, i) => `<stop offset="${((i / (fond.length - 1)) * 100).toFixed(0)}%" stop-color="${c}"/>`)
    .join('')
  const planches = (de: number, a: number) =>
    `<path d="${trace(de, a)}" stroke="#8d5f35" stroke-width="62" stroke-linecap="butt"/><path d="${trace(de, a)}" stroke="#d9a86c" stroke-width="54" stroke-linecap="butt" stroke-dasharray="11 3"/>`
  const chemin =
    decor === 'riviere'
      ? planches(-0.6, CASES + 0.4)
      : `<path d="${trace(-0.6, CASES + 0.3)}" stroke="${sentier[0]}" stroke-width="58"/><path d="${trace(-0.6, CASES + 0.3)}" stroke="${sentier[1]}" stroke-width="48"/>`
  const cases = Array.from({ length: CASES }, (_, n) => {
    const i = n + 1
    const { x, y } = pointDe(i)
    return `<g class="case${i <= atteinte ? ' faite' : ''}" data-n="${i}" transform="translate(${x.toFixed(1)} ${y})"><circle r="20"/><text y="7">${i}</text></g>`
  }).join('')
  const coffres = Array.from({ length: CASES / ENTRE_COFFRES }, (_, n) => {
    const i = (n + 1) * ENTRE_COFFRES
    const grand = i === CASES
    const { x, y } = pointDe(i)
    const cote = x > 180 ? -1 : 1
    const t = grand ? 1.35 : 0.8
    return `<g data-coffre="${i}" class="coffre${i <= atteinte ? ' ouvert' : ''}" transform="translate(${(x + cote * (grand ? 92 : 64)).toFixed(1)} ${y + 22}) scale(${t})">${contenuCoffre(grand)}</g>`
  }).join('')
  const depart = pointDe(0)
  return `<svg viewBox="0 0 ${LARGEUR} ${HAUTEUR}" aria-hidden="true">
    <defs><linearGradient id="fond-carte" x1="0" y1="1" x2="0" y2="0">${bandes}</linearGradient></defs>
    <rect width="${LARGEUR}" height="${HAUTEUR}" fill="url(#fond-carte)"/>
    <g stroke-linecap="round" stroke-linejoin="round">
      ${decor === 'jungle' ? riviereEtPont() : ''}
      ${bordures(bordure)}
      <g fill="none" stroke-linecap="round">${chemin}${decor === 'jungle' ? planches(12.7, 14.3) : ''}</g>
      ${elements.map(poser).join('')}
      <ellipse cx="${depart.x}" cy="${depart.y + 4}" rx="30" ry="18" fill="#fff" opacity=".7"/>
      ${cases}${coffres}
    </g></svg>`
}

const contenuCoffre = (grand: boolean) => {
  const bois = grand ? '#c9702f' : '#b5793f'
  return `
    <g class="lueur"><circle cy="-34" r="46" fill="#ffe27a" opacity=".55"/>${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path transform="translate(0 -34) rotate(${a})" d="M-4-40h8l-4-18z" fill="#ffd23d"/>`).join('')}</g>
    <ellipse cy="2" rx="40" ry="6" fill="#0003"/>
    <g class="tresor"><circle cx="-16" cy="-32" r="9" fill="#ff7a9c"/><circle cx="0" cy="-38" r="10" fill="#ffc83d"/><circle cx="16" cy="-32" r="9" fill="#58c4dd"/><path d="m0-46 2 5 6 1-4 4 1 6-5-3-5 3 1-6-4-4 6-1z" fill="#fff"/></g>
    <path d="M-34-28h68V0h-68z" fill="${bois}"/><path d="M-34-28h68v7h-68zM-34-6h68v6h-68zM-27-28h8V0h-8zM19-28h8V0h-8z" fill="#ffc83d"/>
    <g class="couvercle"><path d="M-36-27c0-30 72-30 72 0z" fill="${bois}"/><path d="M-36-27c0-30 72-30 72 0h-7c0-20-58-20-58 0z" fill="#ffc83d"/><path d="M-36-32h72v6h-72z" fill="#ffc83d"/></g>
    <g class="serrure"><rect x="-8" y="-32" width="16" height="16" rx="4" fill="#ffe27a" stroke="#a87400" stroke-width="2"/><circle cy="-25" r="3" fill="#6b4a00"/><path d="M0-24v5" stroke="#6b4a00" stroke-width="3"/></g>`
}

/** Le coffre en grand, pour l'animation d'ouverture */
export const svgCoffre = (grand: boolean) =>
  `<svg viewBox="-62 -96 124 104" aria-hidden="true"><g stroke-linecap="round" stroke-linejoin="round">${contenuCoffre(grand)}</g></svg>`
