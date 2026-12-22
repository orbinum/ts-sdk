/**
 * `FeeCredited { validator, asset_id, amount }`, from a spend that paid above its price:
 * the tip, credited to the validator that authored the block, pending until claimed. A
 * private staking spend's fee is in shares and is credited whole.
 */
export type FeeCreditedEvent = {
    validator: string;
    assetId: number;
    amount: bigint;
};
