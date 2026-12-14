let langue: string | undefined

/** Langue des mots entre accolades, pour le sujet affiché en ce moment. */
export const langueEtrangere = () => langue

export function choisirLangue(code: string | undefined) {
  langue = code
}
