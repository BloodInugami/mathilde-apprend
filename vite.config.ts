import { readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// Chaque fichier JSON de public/sujets/ devient un sujet du jeu, sans toucher au code.
const sujets = readdirSync('public/sujets')
  .filter((f) => f.endsWith('.json'))
  .map((f) => f.replace(/\.json$/, ''))

export default defineConfig({
  // Doit être le nom du repo GitHub (adresse du site : /mathilde-apprend/)
  base: '/mathilde-apprend/',
  define: { __SUJETS__: JSON.stringify(sujets) },
})
