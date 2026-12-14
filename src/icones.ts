import { h } from './dom.ts'

/** Icônes de l'interface, au trait, dans la couleur du texte. */
const TRACES = {
  maison: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  son: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  muet: '<path d="M6 16v-5a6 6 0 0 1 1-3.300M10 5.300A6 6 0 0 1 18 11v3M16 18H4l2-2M10 21h4M4 4l16 16"/>',
  parler: '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.200a8 8 0 0 1 0 11.600"/>',
  reglages: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  livre: '<path d="M12 6.500C10 5 7 4.500 4 5v13c3-.5 6 0 8 1.500 2-1.500 5-2 8-1.500V5c-3-.5-6 0-8 1.500zM12 6.500v13"/>',
  etoile: '<path d="m12 4 2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>',
  carte: '<path d="M4 6.500 9 4.500l6 2 5-2v13l-5 2-6-2-5 2zM9 4.500v13M15 6.500v13"/>',
  effacer: '<path d="M9 6h11v12H9l-5-6zM12 10l4 4M16 10l-4 4"/>',
}

export function icone(nom: keyof typeof TRACES) {
  const el = h('span.icone', { 'aria-hidden': 'true' })
  el.innerHTML = `<svg viewBox="0 0 24 24">${TRACES[nom]}</svg>`
  return el
}
