/**
 * `Inadmissible`, by the code the runtime rejects `staking.validate` with.
 * `TooManyCandidates` (7): the candidate list is full (`MaxTargets`) and the account is
 * not in it. `SessionKeysInUse` (8): `session.setKeys` / `purgeKeys` from a validator of
 * the current or queued session, whose keys are in use until it leaves the set.
 */
export const CANDIDACY_REJECTIONS = {
    1: 'NotApproved',
    2: 'Banned',
    3: 'NoSessionKeys',
    4: 'InsufficientSelfBond',
    5: 'CommissionTooHigh',
    6: 'NotBonded',
    7: 'TooManyCandidates',
    8: 'SessionKeysInUse',
} as const;
