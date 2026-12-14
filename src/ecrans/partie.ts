import { confettis } from '../confettis.ts'
import { h, riche } from '../dom.ts'
import { choisirLangue } from '../langue.ts'
import { mascotte } from '../mascotte.ts'
import { aller, majBonbons, rentrer } from '../navigation.ts'
import { boutonLire, seTaire } from '../parole.ts'
import { choisirQuestions, Partie } from '../partie.ts'
import { estJouable, typeDe } from '../questions/index.ts'
import { sons } from '../sons.ts'
import {
  estModeTest,
  gagnerBonbons,
  noterEnCours,
  noterPartie,
  noterReponse,
  partieEnCours,
  rapprocherDragon,
  reponsesDu,
} from '../stockage.ts'
import { majuscule } from '../texte.ts'
import type { Question, Sujet } from '../types.ts'
import { offrir } from './cadeaux.ts'
import { ecranFin } from './fin.ts'

const BRAVOS = ['Bravo !', 'Super !', 'Oui, bien joué !', 'Génial !']

/** Les questions sont tirées au sort, ou toutes posées dans l'ordre en mode test. */
function nouvellePartie(sujet: Sujet) {
  const jouables = sujet.questions.filter(estJouable)
  return new Partie(
    estModeTest()
      ? jouables
      : choisirQuestions(jouables, sujet.recompenses.questions_par_partie, reponsesDu(sujet.id)),
  )
}

/**
 * Lance une partie avec les questions choisies. Sans liste, reprend la partie commencée :
 * une nouvelle ne démarre que si la précédente est finie.
 */
export function jouer(sujet: Sujet, choisies?: Question[]) {
  choisirLangue(sujet.langue_etrangere)
  const commencee = partieEnCours(sujet.id)
  const partie = choisies
    ? new Partie(choisies)
    : commencee
      ? Partie.reprendre(commencee)
      : nouvellePartie(sujet)
  const garder = () => noterEnCours(sujet.id, partie.etat)

  const pastilles = h(partie.total > 20 ? 'div.pastilles.serrees' : 'div.pastilles', { role: 'img' })
  const scene = h('div.scene')
  const ecran = h('div.partie', {}, pastilles, scene)

  function majPastilles(courante?: number) {
    const faites = partie.pastilles.filter((p) => p !== 'a-faire').length
    pastilles.setAttribute('aria-label', `${faites} sur ${partie.total}`)
    pastilles.replaceChildren(
      ...partie.pastilles.map((p, i) => h(`i.${p}${i === courante ? '.courante' : ''}`)),
    )
  }

  function suivante() {
    seTaire()
    const tour = partie.courante
    if (!tour) return terminer()
    majPastilles(tour.pastille)
    const { question } = tour
    const type = typeDe(question)
    let repondu = false
    scene.replaceChildren(
      type.afficher(question, {
        sujet,
        repondre(juste, aRevoir) {
          if (repondu) return
          repondu = true
          const revient = partie.repondre(juste, aRevoir)
          garder()
          noterReponse(sujet.id, question.id, juste)
          if (juste) {
            gagnerBonbons(sujet.recompenses.bonbons_par_bonne_reponse)
            rapprocherDragon()
            majBonbons(true)
            sons.juste()
            sons.bonbon()
            navigator.vibrate?.(30)
          } else if (type.toujoursFini) {
            sons.range()
          } else {
            sons.erreur()
          }
          majPastilles()
          montrerRetour(question, type.solution(question, sujet), juste, revient)
        },
      }),
    )
    // Tous les types de questions ont un énoncé : l'image va dessous.
    if (question.image) scene.querySelector('.enonce')!.after(h('p.image', { 'aria-hidden': 'true' }, question.image))
    window.scrollTo(0, 0)
  }

  function montrerRetour(question: Question, solution: string, juste: boolean, revient: boolean) {
    const { toujoursFini } = typeDe(question)
    const titre = juste ? BRAVOS[Math.floor(Math.random() * BRAVOS.length)] : (toujoursFini ?? 'Presque !')
    const texte = question.explication ?? typeDe(question).rappel?.(question) ?? majuscule(solution)
    const continuer = h('button.gros', { type: 'button', onclick: suivante }, 'Continuer')
    scene.append(
      h(
        `section.retour.${juste ? 'juste' : 'presque'}`,
        { 'aria-live': 'polite' },
        h('div.tete-retour', {}, mascotte(juste || toujoursFini ? 'bravo' : 'courage'), h('h2', {}, juste ? `${titre} 🍬` : titre)),
        h('div.enonce', {}, h('p', {}, ...riche(texte)), boutonLire(texte)),
        revient && h('p.petit', {}, 'On la refait tout à l’heure.'),
        continuer,
      ),
    )
    continuer.focus({ preventScroll: true })
    // Une question haute passerait sous ce bandeau, et la bonne réponse avec.
    window.scrollTo(0, document.documentElement.scrollHeight)
  }

  function terminer() {
    noterEnCours(sujet.id)
    noterPartie(sujet.id)
    const bonus = partie.parfaite ? sujet.recompenses.bonbons_bonus_partie_parfaite : 0
    if (bonus) gagnerBonbons(bonus)
    const { stickers_bonus_partie_parfaite = 0 } = sujet.recompenses
    offrir(1 + (partie.parfaite ? stickers_bonus_partie_parfaite : 0))
    aller(ecranFin({ partie, bonus, rejouer: () => jouer(sujet), rentrer }))
    if (bonus) majBonbons(true)
    confettis()
    sons.confettis()
  }

  garder()
  aller(ecran)
  suivante()
}
