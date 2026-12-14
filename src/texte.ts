/** Un bout de texte. Entre accolades dans les JSON, il est dans la langue étrangère du sujet. */
export interface Morceau {
  texte: string
  etranger: boolean
}

/** « {Red}, c'est rouge. » donne « Red » (étranger) puis « , c'est rouge. » */
export function morceaux(texte: string): Morceau[] {
  return texte
    .split(/(\{[^{}]*\})/)
    .filter(Boolean)
    .map((t) => (t.startsWith('{') ? { texte: t.slice(1, -1), etranger: true } : { texte: t, etranger: false }))
}

export const sansAccolades = (texte: string) => texte.replace(/[{}]/g, '')

/** Met un mot à la place de ___. Les accolades ne s'emboîtent pas : « {___ you} » et « {thank} » donnent « {thank you} ». */
export function completer(phrase: string, mot: string) {
  return phrase.replace(/(\{[^{}_]*)?_{2,}/, (_, ouvert?: string) =>
    ouvert === undefined ? mot : ouvert + sansAccolades(mot),
  )
}

/** Ce que la voix doit dire, morceau par morceau. Le trou ___ devient une pause. */
export function aLire(texte: string): Morceau[] {
  return morceaux(texte)
    .flatMap((m) => m.texte.split(/_{2,}/).map((t) => ({ ...m, texte: t.replace(/^[\s,.;:!?»]+/, '').trim() })))
    .filter((m) => /[\p{L}\p{N}]/u.test(m.texte))
}

export const aDesLettres = (texte: string) => /\p{L}/u.test(texte)

/** Ni lettre, ni chiffre : la voix dirait « cercle rouge » et donnerait la réponse. */
export const queDesEmojis = (texte: string) => !/[\p{L}\p{N}]/u.test(texte)

export function majuscule(texte: string) {
  return texte.replace(/^\{?\p{L}/u, (debut) => debut.toUpperCase())
}
