import { animer, h } from '../dom.ts'
import { icone } from '../icones.ts'
import { aller, rentrer } from '../navigation.ts'
import { CODE_PARENT } from '../reglages.ts'
import {
  bonbons, changerModeTest, choisirCouverture, couverture, estModeTest, exporter, lireSauvegarde, reinitialiser, restaurer,
  stickersGagnes, type Couverture, type Progression,
} from '../stockage.ts'
import type { Sujet } from '../types.ts'
import { ecranProgres } from './progres.ts'

/** Pavé numérique, puis menu si le code est bon. */
export function ecranParent(sujets: Sujet[]) {
  let saisi = ''
  const points = h('div.code', { role: 'status' })

  function maj() {
    points.setAttribute('aria-label', `${saisi.length} chiffres sur ${CODE_PARENT.length}`)
    points.replaceChildren(...[...CODE_PARENT].map((_, i) => h(i < saisi.length ? 'i.plein' : 'i')))
  }

  function taper(chiffre: string) {
    saisi += chiffre
    maj()
    if (saisi.length < CODE_PARENT.length) return
    if (saisi === CODE_PARENT) return aller(menuParent(sujets))
    saisi = ''
    animer(points, 'secoue')
    setTimeout(maj, 350)
  }

  const touche = (c: string) => h('button', { type: 'button', onclick: () => taper(c) }, c)
  maj()
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Espace parent'),
    h('p', {}, 'Tape le code à 4 chiffres.'),
    points,
    h(
      'div.pave',
      {},
      ...[...'123456789'].map(touche),
      h('span'),
      touche('0'),
      h(
        'button',
        {
          type: 'button',
          'aria-label': 'Effacer',
          onclick: () => {
            saisi = saisi.slice(0, -1)
            maj()
          },
        },
        icone('effacer'),
      ),
    ),
  )
}

function menuParent(sujets: Sujet[]): HTMLElement {
  const test = estModeTest()
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Espace parent'),
    h('button.gros', { type: 'button', onclick: () => aller(ecranProgres(sujets)) }, 'Ses progrès'),
    h('p.aide', {}, 'Les résultats par sujet et les questions à revoir.'),
    // Pas en mode test : on ne sauvegarde et ne remplace que la vraie progression.
    ...(test ? [] : blocSauvegarde(sujets)),
    h(
      'button.gros.clair',
      {
        type: 'button',
        onclick: () => {
          changerModeTest(!test)
          rentrer()
        },
      },
      test ? 'Quitter le mode test' : 'Mode test',
    ),
    h(
      'p.aide',
      {},
      test
        ? 'Tu es en mode test. La vraie progression est intacte.'
        : 'Tout est débloqué et une partie pose toutes les questions, dans l’ordre. La vraie progression ne bouge pas.',
    ),
    h(
      'button.gros.clair',
      { type: 'button', onclick: () => aller(confirmation(sujets)) },
      'Réinitialiser la progression',
    ),
    h('p.aide', {}, 'Remet à zéro les bonbons, les stickers, l’aventure et les réponses.'),
    choixCouverture(),
  )
}

/** Deux boutons pour choisir l'image de l'accueil. Le choix vaut pour ce téléphone. */
function choixCouverture() {
  const choix: [Couverture, string][] = [
    ['noel', '🎄 Noël'],
    ['arc-en-ciel', '🌈 Arc-en-ciel'],
  ]
  const boutons = choix.map(([id, nom]) =>
    h(
      'button.gros.clair',
      {
        type: 'button',
        'aria-pressed': String(couverture() === id),
        onclick: () => {
          choisirCouverture(id)
          boutons.forEach((b, i) => b.setAttribute('aria-pressed', String(choix[i][0] === id)))
        },
      },
      nom,
    ),
  )
  return h('div.couverture', {}, h('h2', {}, 'Image de l’accueil'), h('div.deux-boutons', {}, ...boutons))
}

function blocSauvegarde(sujets: Sujet[]) {
  const message = h('p.aide', { role: 'status' }, 'Garde une copie des bonbons, des stickers, de l’aventure et des réponses dans un fichier.')
  const fichier = h<HTMLInputElement>('input', {
    type: 'file',
    hidden: true,
    onchange: async () => {
      const choisi = fichier.files?.[0]
      if (!choisi) return
      const sauvegarde = lireSauvegarde(await choisi.text().catch(() => ''))
      fichier.value = '' // pour pouvoir reprendre le même fichier
      if (sauvegarde) aller(confirmationRestauration(sujets, sauvegarde))
      else message.textContent = 'Ce fichier n’est pas une sauvegarde du jeu. Rien n’a changé.'
    },
  })
  return [
    h(
      'button.gros.clair',
      {
        type: 'button',
        onclick: () => {
          const nom = telecharger()
          message.textContent = `Regarde dans tes téléchargements : ${nom}`
        },
      },
      'Sauvegarder',
    ),
    h('button.gros.clair', { type: 'button', onclick: () => fichier.click() }, 'Restaurer une sauvegarde'),
    fichier,
    message,
  ]
}

/** Enregistre la progression dans un fichier daté, et rend son nom. */
function telecharger() {
  const d = new Date()
  const deux = (n: number) => String(n).padStart(2, '0')
  const nom = `mathilde-apprend-${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}-${deux(d.getHours())}h${deux(d.getMinutes())}.json`
  const url = URL.createObjectURL(new Blob([exporter()], { type: 'application/json' }))
  const lien = h<HTMLAnchorElement>('a', { href: url, download: nom, hidden: true })
  document.body.append(lien)
  lien.click()
  lien.remove()
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
  return nom
}

const combien = (n: number) => `${n} sticker${n > 1 ? 's' : ''}`

function confirmationRestauration(sujets: Sujet[], sauvegarde: Progression) {
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Tu es sûr ?'),
    h('p', {}, `Dans le fichier : ${sauvegarde.bonbons} 🍬 et ${combien(sauvegarde.stickers.length)}.`),
    h('p', {}, `Maintenant dans le jeu : ${bonbons()} 🍬 et ${combien(stickersGagnes().length)}.`),
    h('p', {}, 'La progression actuelle sera remplacée par celle du fichier.'),
    h(
      'button.gros.danger',
      {
        type: 'button',
        onclick: () => {
          restaurer(sauvegarde)
          rentrer()
        },
      },
      'Oui, restaurer',
    ),
    h('button.gros.clair', { type: 'button', onclick: () => aller(menuParent(sujets)) }, 'Non, annuler'),
  )
}

function confirmation(sujets: Sujet[]) {
  return h(
    'div.parent',
    {},
    h('h1', {}, 'Tu es sûr ?'),
    h(
      'p',
      {},
      estModeTest()
        ? 'Seule la progression du mode test sera effacée.'
        : 'Les bonbons, les stickers, l’aventure et toutes les réponses seront effacés. On ne peut pas revenir en arrière.',
    ),
    h(
      'button.gros.danger',
      {
        type: 'button',
        onclick: () => {
          reinitialiser()
          rentrer()
        },
      },
      'Oui, tout effacer',
    ),
    h('button.gros.clair', { type: 'button', onclick: () => aller(menuParent(sujets)) }, 'Non, annuler'),
  )
}
