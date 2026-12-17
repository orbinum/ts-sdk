/**
 * The bytes of permanent state one `MIN_SPEND_FEE` covers. Mirrors the runtime constant
 * `ShieldedPool.SpendFeeBytes` (`ShieldedPoolModule.spendFeeBytes()` reads the live value):
 * a spend's floor is `MIN_SPEND_FEE` for each such slice of what it stores
 * (`spendFeeFloor`), so a 2→2 transfer with tagged memos pays one `MIN_SPEND_FEE`, and an
 * 8→8 one whose memos all open new channels twelve.
 */
export const SPEND_FEE_BYTES = 1024;
