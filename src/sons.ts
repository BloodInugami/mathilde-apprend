import { estMuet } from './stockage.ts'

let contexte: AudioContext | undefined

interface Note {
  /** Fréquence en Hz */
  f: number
  /** Début, en secondes */
  t?: number
  duree?: number
  volume?: number
  forme?: OscillatorType
  /** Fréquence d'arrivée, pour un son qui glisse */
  vers?: number
}

function jouer(...notes: Note[]) {
  if (estMuet()) return
  try {
    contexte ??= new AudioContext()
    void contexte.resume()
    for (const { f, t = 0, duree = 0.2, volume = 0.18, forme = 'triangle', vers } of notes) {
      const debut = contexte.currentTime + t
      const oscillateur = contexte.createOscillator()
      const gain = contexte.createGain()
      oscillateur.type = forme
      oscillateur.frequency.setValueAtTime(f, debut)
      if (vers) oscillateur.frequency.exponentialRampToValueAtTime(vers, debut + duree)
      gain.gain.setValueAtTime(0.0001, debut)
      gain.gain.exponentialRampToValueAtTime(volume, debut + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, debut + duree)
      oscillateur.connect(gain).connect(contexte.destination)
      oscillateur.start(debut)
      oscillateur.stop(debut + duree + 0.02)
    }
  } catch {
    // Pas de son disponible : le jeu continue en silence.
  }
}

const DO = 523.25, MI = 659.25, SOL = 783.99, DO2 = 1046.5, MI2 = 1318.5, SOL2 = 1568

export const sons = {
  tap: () => jouer({ f: 440, vers: 560, duree: 0.07, volume: 0.08, forme: 'sine' }),
  juste: () =>
    jouer({ f: DO }, { f: MI, t: 0.09 }, { f: SOL, t: 0.18 }, { f: DO2, t: 0.27, duree: 0.35 }),
  erreur: () =>
    jouer(
      { f: 392, duree: 0.25, volume: 0.1, forme: 'sine' },
      { f: 330, t: 0.18, duree: 0.35, volume: 0.1, forme: 'sine' },
    ),
  bonbon: () =>
    jouer(
      { f: MI2, t: 0.45, duree: 0.1, volume: 0.1, forme: 'sine' },
      { f: SOL2, t: 0.53, duree: 0.25, volume: 0.1, forme: 'sine' },
    ),
}
