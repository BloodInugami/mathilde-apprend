import './style.css'
import { h } from './dom.ts'
import { ecranAccueil } from './ecrans/accueil.ts'
import { demarrer } from './navigation.ts'
import { activerHorsLigne } from './pwa.ts'
import type { Sujet } from './types.ts'

const racine = document.querySelector<HTMLElement>('#app')!

async function chargerSujet(id: string): Promise<Sujet> {
  const reponse = await fetch(`${import.meta.env.BASE_URL}sujets/${id}.json`)
  return { ...(await reponse.json()), id }
}

const resultats = await Promise.allSettled(__SUJETS__.map(chargerSujet))
const sujets = resultats.flatMap((r) => (r.status === 'fulfilled' ? [r.value] : []))

if (sujets.length) {
  demarrer(racine, () => ecranAccueil(sujets))
} else {
  racine.replaceChildren(
    h(
      'main.accueil',
      {},
      h('h1', {}, 'Le jeu ne s’est pas chargé.'),
      h('button.gros', { type: 'button', onclick: () => location.reload() }, 'Réessayer'),
    ),
  )
}

activerHorsLigne()
