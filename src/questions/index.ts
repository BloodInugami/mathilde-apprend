import type { Question } from '../types.ts'
import type { TypeQuestion } from './commun.ts'
import { qcm } from './qcm.ts'

const TYPES = { qcm } as unknown as Record<string, TypeQuestion<Question>>

export const estJouable = (question: Question) => question.type in TYPES
export const typeDe = (question: Question) => TYPES[question.type]
