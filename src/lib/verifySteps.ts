import { accountOf } from './audience'
import type { Profile } from './types'

export type StepKey = 'about' | 'id' | 'student' | 'selfie' | 'momo'

/** Which steps a saved profile has already finished (used to reopen where they left off). */
export function stepsDone(p: Profile): Record<StepKey, boolean> {
  const student = accountOf(p) === 'student'
  return {
    about: !!(p.full_name?.trim() && p.phone?.trim() && p.date_of_birth && p.gender && (student
      ? p.school?.trim() && p.programme?.trim() && p.study_year && p.student_id_number?.trim()
      : p.city?.trim() && p.occupation?.trim() && p.work_status)),
    id: !!p.id_card_path, student: !!p.student_card_path, selfie: !!p.selfie_path,
    momo: !!(p.momo_number?.trim() && p.momo_name?.trim()),
  }
}


/** Steps this person has to do (non-students have no student card step), and how many are done. */
export function verifyProgress(p: Profile): { done: number; total: number } {
  const d = stepsDone(p)
  const keys: StepKey[] = accountOf(p) === 'student' ? ['about', 'id', 'student', 'selfie', 'momo'] : ['about', 'id', 'selfie', 'momo']
  return { done: keys.filter((k) => d[k]).length, total: keys.length }
}
