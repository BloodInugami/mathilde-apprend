import { h } from './dom.ts'
import { icone } from './icones.ts'
import { langueEtrangere } from './langue.ts'
import { aLire, sansAccolades } from './texte.ts'

const synthese = globalThis.speechSynthesis as SpeechSynthesis | undefined

export const peutLire = () => Boolean(synthese)

/** La voix de cette langue exacte (en-GB), sinon une autre de la même langue (en-*). */
function voixPour(langue: string) {
  const cherche = langue.toLowerCase()
  const voix = synthese!.getVoices().map((v) => ({ v, langue: v.lang.replace('_', '-').toLowerCase() }))
  return (voix.find((x) => x.langue === cherche) ?? voix.find((x) => x.langue.split('-')[0] === cherche.split('-')[0]))?.v
}

// Certains navigateurs chargent la liste des voix en différé : on la demande tout de suite.
synthese?.getVoices()

export function seTaire() {
  synthese?.cancel()
}

export function lire(texte: string) {
  if (!synthese) return
  synthese.cancel()
  for (const morceau of aLire(texte)) {
    const phrase = new SpeechSynthesisUtterance(morceau.texte)
    phrase.lang = (morceau.etranger && langueEtrangere()) || 'fr-FR'
    phrase.rate = 0.9
    const voix = voixPour(phrase.lang)
    if (voix) phrase.voice = voix
    synthese.speak(phrase)
  }
}

/** Bouton 🔊. Ne lit que si on appuie dessus. */
export function boutonLire(texte: string) {
  return h(
    'button.lire',
    { type: 'button', 'aria-label': `Écouter : ${sansAccolades(texte)}`, hidden: !synthese, onclick: () => lire(texte) },
    icone('parler'),
  )
}
