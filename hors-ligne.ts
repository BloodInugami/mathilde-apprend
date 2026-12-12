import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { Plugin } from 'vite'

/** Écrit dist/sw.js, qui garde une copie de tous les fichiers du jeu pour jouer hors ligne. */
export function horsLigne(nom: string): Plugin {
  let dossier: string
  let base: string
  return {
    name: 'hors-ligne',
    apply: 'build',
    configResolved(config) {
      dossier = config.build.outDir
      base = config.base
    },
    closeBundle() {
      const fichiers = readdirSync(dossier, { recursive: true, withFileTypes: true })
        .filter((f) => f.isFile() && !/^sw\.js$|\.woff$/.test(f.name))
        .map((f) => join(f.parentPath, f.name))
        .sort()
      const empreinte = createHash('sha256')
      for (const f of fichiers) empreinte.update(f).update(readFileSync(f))
      const adresses = fichiers.map((f) =>
        f === join(dossier, 'index.html') ? base : base + f.slice(dossier.length + 1),
      )
      writeFileSync(
        join(dossier, 'sw.js'),
        `const PREFIXE = ${JSON.stringify(nom + ':')}
const CACHE = PREFIXE + ${JSON.stringify(empreinte.digest('hex').slice(0, 12))}
const ACCUEIL = ${JSON.stringify(base)}
const FICHIERS = ${JSON.stringify(adresses, null, 2)}

self.addEventListener('install', (e) => {
  self.skipWaiting()
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(FICHIERS.map((f) => new Request(f, { cache: 'reload' })))),
  )
})

self.addEventListener('activate', (e) => {
  // Les autres sites du même compte GitHub partagent ce stockage : on ne touche qu'à nos caches.
  e.waitUntil(
    caches
      .keys()
      .then((cles) => Promise.all(cles.filter((c) => c.startsWith(PREFIXE) && c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  const cherche = e.request.mode === 'navigate' ? ACCUEIL : e.request
  e.respondWith(
    caches.open(CACHE).then((c) => c.match(cherche, { ignoreSearch: true, ignoreVary: true })).then((r) => r ?? fetch(e.request)),
  )
})
`,
      )
    },
  }
}
