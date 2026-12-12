import { confettis } from '../confettis.ts'
import { h, majuscule } from '../dom.ts'
import { aller, majBonbons, rentrer } from '../navigation.ts'
import { boutonLire, seTaire } from '../parole.ts'
import { choisirQuestions, Partie, tirerSticker } from '../partie.ts'
import { estJouable, typeDe } from '../questions/index.ts'
import { sons } from '../sons.ts'
import {
  estModeTest,
  gagnerBonbons,
  gagnerSticker,
  noterPartie,
  noterReponse,
  reponsesDu,
  stickersGagnes,
} from '../stockage.ts'
import type { Question, Sujet } from '../types.ts'
import { ecranFin } from './fin.ts'

const BRAVOS = ['Bravo !', 'Super !', 'Oui, bien joué !', 'Génial !']

/** Lance une partie. Sans liste de questions, elles sont tirées au sort (toutes, dans l'ordre, en mode test). */
export function jouer(sujet: Sujet, choisies?: Question[]) {
  const jouables = sujet.questions.filter(estJouable)
  const questions =
    choisies ??
    (estModeTest()
      ? jouables
      : choisirQuestions(jouables, sujet.recompenses.questions_par_partie, reponsesDu(sujet.id)))
  const partie = new Partie(questions)

  const pastilles = h('div.pastilles', { role: 'img' })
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
          noterReponse(sujet.id, question.id, juste)
          if (juste) {
            gagnerBonbons(sujet.recompenses.bonbons_par_bonne_reponse)
            majBonbons(true)
            sons.juste()
            sons.bonbon()
            navigator.vibrate?.(30)
          } else {
            sons.erreur()
          }
          majPastilles()
          montrerRetour(question, type.solution(question, sujet), juste, revient)
        },
      }),
    )
    window.scrollTo(0, 0)
  }

  function montrerRetour(question: Question, solution: string, juste: boolean, revient: boolean) {
    const titre = juste ? BRAVOS[Math.floor(Math.random() * BRAVOS.length)] : 'Presque !'
    const texte = question.explication ?? typeDe(question).rappel?.(question) ?? majuscule(solution)
    const continuer = h('button.gros', { type: 'button', onclick: suivante }, 'Continuer')
    scene.append(
      h(
        `section.retour.${juste ? 'juste' : 'presque'}`,
        { 'aria-live': 'polite' },
        h('h2', {}, juste ? `🍬 ${titre}` : `💡 ${titre}`),
        h('div.enonce', {}, h('p', {}, texte), boutonLire(texte)),
        revient && h('p.petit', {}, 'On la refait tout à l’heure.'),
        continuer,
      ),
    )
    continuer.focus({ preventScroll: true })
  }

  function terminer() {
    noterPartie(sujet.id)
    const bonus = partie.parfaite ? sujet.recompenses.bonbons_bonus_partie_parfaite : 0
    if (bonus) gagnerBonbons(bonus)
    const { stickers } = sujet.recompenses
    const sticker = tirerSticker(stickers, stickersGagnes())
    if (sticker) gagnerSticker(sticker.id)
    aller(ecranFin({ partie, bonus, sticker, rejouer: () => jouer(sujet), rentrer }))
    if (bonus) majBonbons(true)
    confettis()
    sons.confettis()
    if (sticker) sons.sticker()
  }

  aller(ecran)
  suivante()
}
