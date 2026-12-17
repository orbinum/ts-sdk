/** `FeesClaimed { validator, asset_id, amount }`, from `claim_fees()`: a validator paid its own pending fees. */
export type FeesClaimedEvent = {
    validator: string;
    assetId: number;
    amount: bigint;
};
