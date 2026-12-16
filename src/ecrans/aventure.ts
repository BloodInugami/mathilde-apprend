import { avantCoffre, caseDe, CASES, decorDe, niveauDe, prochaineCase, tresorDe, type Tresor } from '../aventure.ts'
import { HAUTEUR, LARGEUR, pointDe, svgCarte, svgCoffre, titreDe } from '../carte.ts'
import { confettis, feuDArtifice } from '../confettis.ts'
import { animer, h } from '../dom.ts'
import { mascotte } from '../mascotte.ts'
import { aller, majBonbons } from '../navigation.ts'
import { sons } from '../sons.ts'
import { aventure, faireUnPas, gagnerBonbons } from '../stockage.ts'
import type { Sticker } from '../types.ts'
import { cadeauxPrets, carteSticker, choixStickers, gagnerLegendaire, offrir } from './cadeaux.ts'

/** Temps d'une case (ms). On accélère quand il y en a beaucoup à parcourir. */
const PAS_LENT = 600
const PAS_RAPIDE = 220
const VOYAGE = 9000

const attendre = (ms: number) => new Promise((suite) => setTimeout(suite, ms))

/** « Mon aventure » : la carte, où le dragon parcourt les cases gagnées depuis la dernière visite. */
export function voirAventure() {
  const reduit = matchMedia('(prefers-reduced-motion: reduce)').matches
  const niveau = h('h1')
  const suite = h('p.avance', { role: 'status' })
  const dragon = h('div.dragon', {}, mascotte('bonjour'))
  const dessin = h('div.dessin-carte')
  const carte = h('div.carte-aventure', {}, dessin, dragon)
  const boite = h('div.defile', { tabindex: '0', role: 'img' }, carte)
  const ecran = h('div.aventure', {}, niveau, suite, boite)

  function annoncer() {
    const { pas, vus, reste } = aventure()
    const n = avantCoffre(vus)
    const quoi = caseDe(vus) >= CASES - 10 ? 'le grand trésor' : 'le coffre'
    // Pendant que le dragon marche, on compte les cases. Arrivé, on dit comment avancer encore.
    suite.textContent = vus < pas ? `Encore ${n} case${n > 1 ? 's' : ''} avant ${quoi}.` : prochaineCase(reste)
    boite.setAttribute('aria-label', `Tiflamme est sur la case ${caseDe(vus)} sur ${CASES}`)
  }

  /** Met le dragon sur une case du chemin affiché (30 compris, avant d'ouvrir le suivant). */
  function placer(i: number, doux: boolean) {
    const { x, y } = pointDe(i)
    dragon.classList.toggle('a-gauche', pointDe(i + 1).x < x)
    dragon.style.left = `${(x / LARGEUR) * 100}%`
    dragon.style.top = `${(y / HAUTEUR) * 100}%`
    boite.scrollTo({
      top: (y / HAUTEUR) * carte.offsetHeight - boite.clientHeight * 0.6,
      behavior: doux ? 'smooth' : 'instant',
    })
  }

  function dessiner() {
    const { vus } = aventure()
    const n = niveauDe(vus)
    const decor = decorDe(n)
    niveau.textContent = `Niveau ${n} : ${titreDe(decor)}`
    dessin.innerHTML = svgCarte({ decor, atteinte: caseDe(vus) })
    dragon.style.transition = 'none'
    placer(caseDe(vus), false)
    void dragon.offsetWidth // sans ça, le dragon glisserait depuis son ancienne place
    dragon.style.transition = ''
    annoncer()
  }

  async function avancer() {
    const { pas, vus } = aventure()
    const duree = Math.max(PAS_RAPIDE, Math.min(PAS_LENT, VOYAGE / (pas - vus)))
    dragon.style.setProperty('--pas', `${duree}ms`)
    await attendre(reduit ? 0 : 700)
    while (ecran.isConnected && aventure().vus < aventure().pas) {
      const arrivee = faireUnPas()
      const tresor = tresorDe(arrivee)
      // Le gain est noté tout de suite : quitter l'écran pendant l'animation ne fait rien perdre.
      let legendaire: Sticker | undefined
      if (tresor) {
        gagnerBonbons(tresor.bonbons)
        offrir(tresor.stickers)
        if (tresor.legendaire) legendaire = gagnerLegendaire()
      }
      const i = caseDe(arrivee) || CASES
      dessin.querySelector(`[data-n="${i}"]`)!.classList.add('faite')
      placer(i, !reduit)
      if (!reduit) {
        animer(dragon, 'saute-case')
        sons.pas()
        await attendre(duree)
      }
      if (!tresor) {
        annoncer()
        continue
      }
      await attendre(reduit ? 0 : 250)
      if (ecran.isConnected) ouvrir(tresor, i, legendaire)
      return // la marche reprend quand l'enfant ferme le coffre
    }
  }

  function ouvrir(tresor: Tresor, i: number, legendaire?: Sticker) {
    const coffre = h('div.grand-coffre.coffre')
    coffre.innerHTML = svgCoffre(tresor.grand)
    const gains = h('div.gains')
    const continuer = h(
      'button.gros',
      {
        type: 'button',
        hidden: true,
        onclick: () => {
          voile.remove()
          if (tresor.grand) dessiner()
          else annoncer()
          void avancer()
        },
      },
      tresor.grand ? 'Nouveau chemin' : 'Continuer',
    )
    const voile = h(
      'div.voile',
      { role: 'dialog', 'aria-label': 'Coffre' },
      h(
        'div.panneau',
        {},
        h('h2', {}, tresor.grand ? 'Le grand trésor !' : 'Un coffre !'),
        coffre,
        gains,
        continuer,
      ),
    )
    ecran.append(voile)

    setTimeout(
      () => {
        if (!voile.isConnected) return
        coffre.classList.add('ouvert')
        dessin.querySelector(`[data-coffre="${i}"]`)!.classList.add('ouvert')
        sons.coffre()
        majBonbons(true)
        if (tresor.grand) feuDArtifice()
        else confettis()
        gains.append(h('p.bonus', {}, `+${tresor.bonbons} 🍬`))
        if (legendaire) {
          sons.legendaire()
          gains.append(h('div.gain', {}, h('p.titre-legendaire', {}, '✨ Un dragon légendaire ! ✨'), carteSticker(legendaire)))
        }
        if (!tresor.stickers) continuer.hidden = false
        else if (cadeauxPrets() > 0) gains.append(choixStickers(() => (continuer.hidden = false)))
        else {
          gains.append(h('p', {}, 'Ton album est complet !'))
          continuer.hidden = false
        }
      },
      reduit ? 0 : 700,
    )
  }

  aller(ecran)
  dessiner()
  void avancer()
}
