/**
 * `staking.validate` is refused before it costs a fee when the account fails a
 * condition, with `InvalidTransaction::Custom(code)`, and so is a session key change by
 * a validator whose keys are in use (8). The codes are stable.
 */
export type { CandidacyCheck } from './candidacy-check';
export { candidacyChecklist } from './candidacy-checklist';
export type { CandidacyRejection } from './candidacy-rejection';
export { candidacyRejection } from './candidacy-rejection-of';
export { CANDIDACY_REJECTIONS } from './candidacy-rejections';
export { firstCandidacyFailure } from './first-candidacy-failure';
