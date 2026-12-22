/**
 * `SpendPricePaid { asset_id, amount }`, from every spend: its price (what a signed
 * extrinsic of its length and weight pays, plus the storage fee) routed like any
 * transaction fee, to the treasury and the era's reward pool. Only what the spend paid
 * above it is credited to the author (`FeeCredited`).
 */
export type SpendPricePaidEvent = {
    assetId: number;
    amount: bigint;
};
