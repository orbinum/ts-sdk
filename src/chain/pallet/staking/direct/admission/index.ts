/**
 * Who may validate, as the runtime decides it (`staking/admission.rs`,
 * `staking/candidacy.rs`), so a client can say why before anyone signs, and when a
 * change counts.
 */
export {
    CANDIDACY_REJECTIONS,
    candidacyChecklist,
    candidacyRejection,
    firstCandidacyFailure,
} from './candidacy';
export type { CandidacyCheck, CandidacyRejection } from './candidacy';
export { changesApplyFrom } from './changes-apply-from';
export { isBanned } from './is-banned';
export { minSelfBond } from './min-self-bond';
