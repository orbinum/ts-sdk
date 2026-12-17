/**
 * Smallest fee a spend (`private_transfer` / `unshield`) may carry, in planck: 0.001
 * ORB, for each `SPEND_FEE_BYTES` of state it writes (`spendFeeFloor`). Mirrors the runtime constant `ShieldedPool.MinSpendFee`, which moves only with a
 * runtime upgrade (`ShieldedPoolModule.minSpendFee()` reads the live value); below it
 * the spend is rejected (`FeeTooLow`, or `Payment` at pool admission). The fee comes
 * out of the shielded note and is credited to the block author's validator account,
 * which is what lets a user with no public balance spend a note at all. A sender may
 * pay more; the fee is a public argument of the spend, bound by its proof.
 */
export const MIN_SPEND_FEE = 1_000_000_000_000_000n;
