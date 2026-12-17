import type { CANDIDACY_REJECTIONS } from './candidacy-rejections';

/** A reason the runtime refuses a candidacy. */
export type CandidacyRejection = (typeof CANDIDACY_REJECTIONS)[keyof typeof CANDIDACY_REJECTIONS];
