import { h } from './dom.ts'

/** La dame crocodile. Dessinée en morceaux, pour changer d'expression sans tout refaire. */
export type Humeur = 'bonjour' | 'bravo' | 'courage'

const OEIL_OUVERT = `
  <g class="yeux">
    <ellipse cx="136" cy="62" rx="13" ry="15" fill="#fff"/><circle cx="140" cy="64" r="7" fill="#12303b"/><circle cx="142" cy="61" r="2.500" fill="#fff"/>
    <ellipse cx="103" cy="64" rx="17" ry="19" fill="#fff"/><circle cx="108" cy="67" r="9.500" fill="#12303b"/><circle cx="111.500" cy="63" r="3.500" fill="#fff"/>
  </g>
  <path d="M85 60c3-14 12-20 22-19 7 1 12 6 14 13M124 54c3-8 8-10 13-10 6 0 10 4 13 11" fill="none" stroke="#12303b" stroke-width="4.500"/>
  <path d="m87 52-10-7M93 45l-7-10M102 41l-3-11M146 48l6-8M150 54l9-5" stroke="#12303b" stroke-width="4"/>`

const OEIL_RIEUR = `
  <path d="M87 70c4-16 27-17 33 0M126 66c3-12 19-13 24 0" fill="none" stroke="#12303b" stroke-width="5.500"/>
  <path d="m88 63-10-5M94 57l-7-9M146 58l7-6M150 63l9-3" stroke="#12303b" stroke-width="4"/>`

const BOUCHE_FERMEE = `
  <path d="M84 121c22 14 98 10 136 0-2 17-21 25-52 26-40 2-74-3-84-26z" fill="#7fd0a4"/>
  <path d="M76 115c6 10 24 13 56 13 36 0 66-3 88-10" fill="none" stroke="#1c6b50" stroke-width="4"/>
  <path d="m120 128 6 11 7-11zM146 128l6 11 7-11zM172 126l6 11 7-12zM196 123l6 10 6-12z" fill="#fff" stroke="#1c6b50" stroke-width="2.500"/>`

const BOUCHE_OUVERTE = `
  <path d="M80 116c8 42 44 60 82 56 30-3 44-16 50-34l6-26z" fill="#7fd0a4" stroke="#1c6b50" stroke-width="4"/>
  <path d="M86 118c12 28 42 38 72 35 24-2 38-12 46-35z" fill="#8c2f2a"/>
  <path d="M112 143c14-9 44-10 64 6-20 8-46 6-64-6z" fill="#ff7a5c"/>
  <path d="M76 115c6 6 24 8 56 8 36 0 66-1 88-6" fill="none" stroke="#1c6b50" stroke-width="4"/>
  <path d="m118 123 7 12 7-12zM144 123l7 12 7-12zM170 122l7 12 7-12zM195 120l6 11 7-12z" fill="#fff" stroke="#1c6b50" stroke-width="2.500"/>`

const tete = (humeur: Humeur) => `
  <g stroke-linejoin="round" stroke-linecap="round">
    ${humeur === 'bravo' ? BOUCHE_OUVERTE : BOUCHE_FERMEE}
    <path d="M60 104c-8-30 8-56 34-62 12-3 22 0 28 6 14-8 30 0 32 20 12 14 38 8 52 12 16 4 24 16 20 28-3 9-12 10-24 11-24 3-82 5-110 1-18-2-28-6-32-16z" fill="#3fae84" stroke="#1c6b50" stroke-width="4"/>
    <path d="M186 82c2-10 24-11 29 2" fill="#3fae84" stroke="#1c6b50" stroke-width="4"/>
    <ellipse cx="203" cy="88" rx="5" ry="3.500" fill="#1c6b50"/>
    <path d="M162 92h.1M174 100h.1M158 104h.1" stroke="#1c6b50" stroke-width="5"/>
    <ellipse cx="92" cy="103" rx="12" ry="7" fill="#ff7a5c" opacity=".75"/>
    ${humeur === 'bravo' ? OEIL_RIEUR : OEIL_OUVERT}
    <path d="M48 64C42 34 62 12 90 14c16 1 26 10 28 22-24-2-48 8-70 28z" fill="#12606f" stroke="#12303b" stroke-width="4"/>
    <path d="M38 70c20-24 56-42 92-38" fill="none" stroke="#12303b" stroke-width="10"/>
    <path d="M38 70c20-24 56-42 92-38" fill="none" stroke="#ffc83d" stroke-width="4"/>
    <g fill="#ff7a5c" stroke="#b63c20" stroke-width="2.500"><circle cx="60" cy="30" r="8"/><circle cx="73" cy="36" r="8"/><circle cx="68" cy="50" r="8"/><circle cx="54" cy="51" r="8"/><circle cx="48" cy="38" r="8"/></g>
    <circle cx="61" cy="41" r="7" fill="#ffc83d"/>
    <circle cx="72" cy="126" r="7" fill="#ffc83d" stroke="#b07a00" stroke-width="2.500"/>
  </g>`

const buste = `
  <g stroke-linejoin="round" stroke-linecap="round">
    <path d="M64 78 40 74l14 20-22 4 18 16-18 10 22 10-14 16 26 4z" fill="#f2b632" stroke="#1c6b50" stroke-width="4"/>
    <path d="M66 100c-8 40-8 70-10 100h76c-4-26-2-46 2-62z" fill="#3fae84" stroke="#1c6b50" stroke-width="4"/>
    <path d="M100 138c-6 22-6 42-6 62h38c-4-26-2-46 2-62z" fill="#7fd0a4"/>
    <path d="M6 250c2-38 18-58 50-68 24 14 52 14 76 0 32 10 46 30 48 68z" fill="#12606f" stroke="#12303b" stroke-width="4"/>
    <path d="m56 182 38 68 38-68c-24 14-52 14-76 0z" fill="#fff3d6" stroke="#12303b" stroke-width="4"/>
    <g fill="#fff" stroke="#8fa8b0" stroke-width="2"><circle cx="61" cy="178" r="6.500"/><circle cx="73" cy="186" r="6.500"/><circle cx="87" cy="190" r="6.500"/><circle cx="101" cy="190" r="6.500"/><circle cx="115" cy="186" r="6.500"/><circle cx="127" cy="178" r="6.500"/></g>
  </g>`

const main = (x: number, y: number) => `
  <g transform="translate(${x} ${y})" fill="#3fae84" stroke="#1c6b50" stroke-width="4" stroke-linejoin="round">
    <path d="M0 8C0-6 46-6 46 8v16a7 7 0 0 1-14 2 7.500 7.500 0 0 1-16 0 7 7 0 0 1-16-2z"/>
    <path d="M16 26V14M32 26V14" stroke-linecap="round"/>
  </g>`

const CERVEAU = `
  <g stroke-linejoin="round" stroke-linecap="round" stroke="#c94a2d">
    <path d="M158 140c4 14 4 24 1 34 0 8 24 8 25 0-1-12 3-24 10-34z" fill="#ff9d80" stroke-width="5"/>
    <path d="M188 142c0 24 24 32 48 26 22-6 30-22 24-36z" fill="#ff9d80" stroke-width="5"/>
    <path d="M200 154c18 4 36 0 54-10M212 166c14 1 28-3 40-12" fill="none" stroke-width="4"/>
    <path d="M40 122C10 120 2 88 20 72 12 48 36 28 58 34c10-24 46-30 64-16 20-18 58-16 70 2 26-10 54 6 56 28 28 2 44 30 30 52 12 22-8 46-34 42-18 10-54 8-68 4-26 12-66 8-78-4-20 8-50 0-58-20z" fill="#ff8a6b" stroke-width="5"/>
    <path d="M58 34c10 6 10 16 2 22M90 22c-6 12 4 22 16 16M122 18c-4 12 4 24 18 18M162 12c-6 10 0 22 12 20M192 20c-8 8-4 22 10 20M248 48c-12-4-22 4-20 14M20 72c12-4 24 2 24 12M278 100c-12-6-24 0-24 10M40 122c2-10 12-14 22-10M98 142c0-10 10-16 20-10M176 146c0-10-10-16-22-10M244 142c2-10-8-16-18-12M76 136c-2-6 0-10 4-13M204 144c-4-6-4-10-1-15" fill="none" stroke-width="5"/>
  </g>`

/** Le grand bouton de l'accueil : la dame crocodile derrière son cerveau. */
export const svgAccueil = () => `
<svg viewBox="0 0 320 357" aria-hidden="true">
  <g class="dame" transform="translate(52 0)">${buste}${tete('bonjour')}</g>
  <g transform="translate(12 172)">${CERVEAU}</g>
  ${main(58, 184)}${main(206, 174)}
</svg>`

export const svgTete = (humeur: Humeur) =>
  `<svg viewBox="22 6 208 190" aria-hidden="true">${buste}${tete(humeur)}</svg>`

function depuis(svg: string, classe: string) {
  const el = h(`span.${classe}`)
  el.innerHTML = svg
  return el
}

export const mascotte = (humeur: Humeur) => depuis(svgTete(humeur), 'mascotte')
export const mascotteAccueil = () => depuis(svgAccueil(), 'mascotte-accueil')
