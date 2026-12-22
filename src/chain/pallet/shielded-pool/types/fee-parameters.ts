/**
 * The pool's fee schedule (`FeeParameters`), set by governance.
 *
 * - `storageWeight`: the weight (`ref_time`) a spend is charged for each `SpendFeeBytes`
 *   (1 KiB) of permanent state it writes, on top of its call's. It is priced as any weight,
 *   so it moves with the fee multiplier: `storagePrice` is what it costs now.
 * - `boundaryFee`: parts per million of the value crossing the pool's boundary, split
 *   80/20 between the treasury and the era's reward pool: a shield's amount, an
 *   unshield's, a private call's value out and back in, a validator's fees paid out.
 * - `boundaryFeeCap`: the most one crossing pays, in planck.
 */
export type FeeParameters = {
    storageWeight: bigint;
    boundaryFee: number;
    boundaryFeeCap: bigint;
};
