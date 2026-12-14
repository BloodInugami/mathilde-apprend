import type { Question } from '../types.ts'
import type { TypeQuestion } from './commun.ts'
import { memory } from './memory.ts'
import { qcm } from './qcm.ts'
import { symbole } from './symbole.ts'
import { tri } from './tri.ts'
import { trou } from './trou.ts'
import { vrai_faux } from './vrai-faux.ts'

// Les clés sont les valeurs de « type » dans les JSON.
const TYPES = { memory, qcm, symbole, tri, trou, vrai_faux } as unknown as Record<string, TypeQuestion<Question>>

export const estJouable = (question: Question) => question.type in TYPES
export const typeDe = (question: Question) => TYPES[question.type]
