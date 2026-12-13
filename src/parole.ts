import { h } from './dom.ts'
import { icone } from './icones.ts'

const synthese = 'speechSynthesis' in window ? window.speechSynthesis : null

function voixFrancaise() {
  const voix = synthese!.getVoices().map((v) => ({ v, langue: v.lang.replace('_', '-').toLowerCase() }))
  return (voix.find((x) => x.langue === 'fr-fr') ?? voix.find((x) => x.langue.startsWith('fr')))?.v
}

// Certains navigateurs chargent la liste des voix en différé : on la demande tout de suite.
synthese?.getVoices()

export function seTaire() {
  synthese?.cancel()
}

export function lire(texte: string) {
  if (!synthese) return
  synthese.cancel()
  // Le trou « ___ » devient une pause : on lit les deux morceaux l'un après l'autre.
  for (const morceau of texte.split(/_{2,}/)) {
    if (!/[\p{L}\p{N}]/u.test(morceau)) continue
    const phrase = new SpeechSynthesisUtterance(morceau)
    phrase.lang = 'fr-FR'
    phrase.rate = 0.9
    const voix = voixFrancaise()
    if (voix) phrase.voice = voix
    synthese.speak(phrase)
  }
}

/** Bouton 🔊. Ne lit que si on appuie dessus, jamais tout seul. */
export function boutonLire(texte: string | (() => string)) {
  const contenu = () => (typeof texte === 'string' ? texte : texte())
  return h(
    'button.lire',
    { type: 'button', 'aria-label': `Écouter : ${contenu()}`, hidden: !synthese, onclick: () => lire(contenu()) },
    icone('parler'),
  )
}
