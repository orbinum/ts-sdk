import type { CandidacyRejection } from './candidacy-rejection';

/** One condition of the rule, met or not. */
export interface CandidacyCheck {
    reason: CandidacyRejection;
    ok: boolean;
}
