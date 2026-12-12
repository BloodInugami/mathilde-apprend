import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'
import { horsLigne } from './hors-ligne.ts'

const noms = (dossier: string, extension: string) =>
  readdirSync(dossier)
    .filter((f) => f.endsWith(extension))
    .map((f) => f.slice(0, -extension.length))

export default defineConfig({
  // Doit être le nom du repo GitHub (adresse du site : /mathilde-apprend/)
  base: '/mathilde-apprend/',
  plugins: [horsLigne('mathilde-apprend')],
  // Chaque fichier ajouté dans ces dossiers est pris en compte, sans toucher au code.
  define: {
    __SUJETS__: JSON.stringify(noms('public/sujets', '.json')),
    __DESSINS__: JSON.stringify(noms('public/dessins', '.svg')),
  },
})
