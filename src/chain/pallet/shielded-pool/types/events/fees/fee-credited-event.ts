/**
 * `FeeCredited { validator, asset_id, amount }`, from every spend with a non-zero fee:
 * credited to the validator that authored the block, pending until claimed. For a
 * private call, `amount` is the fee less its gas, which goes to the era fee pool.
 */
export type FeeCreditedEvent = {
    validator: string;
    assetId: number;
    amount: bigint;
};
