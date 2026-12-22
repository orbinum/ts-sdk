import type { PalletErrorKind } from './pallet-error-kind';

/**
 * Every `pallet-shielded-pool` error name classified, plus the few met through the same
 * path; an unlisted name degrades to `unknown`, so a runtime newer than this SDK loses
 * the hint and nothing else. Six are not shielded-pool variants:
 * `NullifierAlreadySpent` (a wallet's own pre-flight check, worded to match the pallet
 * so one situation gets one reaction), `EmptyProof`, `InvalidPublicInputs` and
 * `UnsupportedStatementVersion` (the zk-verifier pallet), and `InsufficientBalance` /
 * `ExistentialDeposit` (the balances pallet). Also:
 * `InsufficientPendingFees` is a `claim_fees` above the caller's pending fees,
 * `AssetManagedByPallet` a pallet-backed asset (private staking shares) moved other
 * than by its own pallet, and `InvalidBoundAction` a bound spend's action refused by
 * the pallet that runs it.
 */
export const ERROR_KINDS: Readonly<Record<string, PalletErrorKind>> = {
    NullifierAlreadyUsed: 'already-spent',
    NullifierAlreadySpent: 'already-spent',
    CommitmentAlreadyExists: 'shape',
    UnknownMerkleRoot: 'stale-proof',
    InvalidAmount: 'amount',
    InsufficientPoolBalance: 'amount',
    FeeTooLow: 'amount',
    AmountBelowBoundaryFee: 'amount',
    InsufficientPendingFees: 'amount',
    EmptyProof: 'proof',
    InvalidPublicInputs: 'proof',
    UnsupportedStatementVersion: 'proof',
    ProofVerificationFailed: 'proof',
    InvalidPublicSignals: 'proof',
    InvalidAssetId: 'asset',
    AssetNotVerified: 'asset',
    AssetNotSupported: 'asset',
    AssetIdAlreadyExists: 'asset',
    AssetManagedByPallet: 'asset',
    InvalidMemoSize: 'shape',
    MemoCommitmentMismatch: 'shape',
    TooManyInputsOrOutputs: 'shape',
    InvalidRecipient: 'shape',
    FeeRecipientUnavailable: 'shape',
    InvalidBoundAction: 'shape',
    InvalidFeeParameters: 'shape',
    MerkleTreeFull: 'capacity',
    PoolResetting: 'paused',
    SpendPriceUnpaid: 'paused',
    PoolInsolvent: 'paused',
    InsufficientBalance: 'balance',
    ExistentialDeposit: 'balance',
};
