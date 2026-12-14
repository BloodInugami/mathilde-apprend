import type { Question } from '../types.ts'
import type { TypeQuestion } from './commun.ts'
import { ecoute } from './ecoute.ts'
import { memory } from './memory.ts'
import { ordre } from './ordre.ts'
import { qcm } from './qcm.ts'
import { relier } from './relier.ts'
import { symbole } from './symbole.ts'
import { tri } from './tri.ts'
import { trou } from './trou.ts'
import { vrai_faux } from './vrai-faux.ts'

// Les clés sont les valeurs de « type » dans les JSON.
const TYPES = { ecoute, memory, ordre, qcm, relier, symbole, tri, trou, vrai_faux } as unknown as Record<string, TypeQuestion<Question>>

/** Faux pour un type inconnu, ou que ce téléphone ne peut pas poser. */
export const estJouable = (question: Question) =>
  Object.hasOwn(TYPES, question.type) && (TYPES[question.type].disponible?.() ?? true)
export const typeDe = (question: Question) => TYPES[question.type]
