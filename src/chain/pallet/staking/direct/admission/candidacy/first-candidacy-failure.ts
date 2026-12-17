import type { CandidacyCheck } from './candidacy-check';
import type { CandidacyRejection } from './candidacy-rejection';

/** The first condition `candidacyChecklist` fails, or null when `validate` would pass. */
export function firstCandidacyFailure(checks: CandidacyCheck[]): CandidacyRejection | null {
    return checks.find((c) => !c.ok)?.reason ?? null;
}
