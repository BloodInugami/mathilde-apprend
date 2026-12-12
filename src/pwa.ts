import { estModeTest } from './stockage.ts'

/** Installe le service worker : le jeu marche ensuite sans réseau. */
export function activerHorsLigne() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  const miseAJour = navigator.serviceWorker.controller !== null
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    // Nouvelle version prête : on recharge, mais jamais au milieu d'une partie.
    if (miseAJour && !history.state?.ecran && !estModeTest()) location.reload()
  })
  navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {})
}
