/**
 * Staking for validators and nominators: bonding, nominating, validating, payouts,
 * session keys and leaving the validator set. Amounts are planck (`bigint`), accounts
 * SS58, commissions `Perbill` parts (0..1e9); controllers are deprecated, so the signer
 * is always the stash. Admission tells a client why `staking.validate` would be refused
 * before it signs; the chain stays the authority.
 */
export {
    CANDIDACY_REJECTIONS,
    candidacyChecklist,
    candidacyRejection,
    changesApplyFrom,
    firstCandidacyFailure,
    isBanned,
    minSelfBond,
} from './admission';
export type { CandidacyCheck, CandidacyRejection } from './admission';
export {
    ERA_FEE_POOL_ACCOUNT,
    FAST_RUNTIME_OPEN_MODE_MIN_SELF_BOND,
    GOVERNANCE_ACCOUNT,
    MAX_NOMINATIONS,
    OPEN_MODE_MIN_SELF_BOND,
    openModeMinSelfBond,
    PERBILL,
} from './constants';
export { claimableEras, paidAutomatically } from './payouts';
export { decodeSessionKeys, isLoopbackNodeUrl, OperatorNode } from './session';
export { StakingModule } from './staking-module';
export type {
    Admission,
    AutoPayoutStatus,
    Backer,
    ExposureOverview,
    PendingPayout,
    RewardDestination,
    SessionKeysWithProof,
    StakingAccount,
    StakingConfig,
    UnlockChunk,
    ValidatorPrefs,
} from './types';
