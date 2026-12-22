/**
 * The bytes of permanent state one storage unit covers. Mirrors the runtime constant
 * `ShieldedPool.SpendFeeBytes` (`ShieldedPoolModule.spendFeeBytes()` reads the live value):
 * a spend pays the storage weight (`FeeParameters.storageWeight`) once for each such
 * slice of what it stores, rounded up, at least one, priced at the fee multiplier
 * (`storagePrice`): a 2→2 transfer with tagged memos pays one unit, and an 8→8 one whose
 * memos all open new channels twelve.
 */
export const SPEND_FEE_BYTES = 1024;
