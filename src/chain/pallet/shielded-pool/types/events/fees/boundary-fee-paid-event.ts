/**
 * `BoundaryFeePaid { asset_id, value, fee }`, when value crosses the pool's boundary (a
 * shield, an unshield, a private call's value out and back in, a validator's fees paid
 * out of the pool or out of private staking): `fee` of the `value` crossing, split like
 * any fee, 80 % to the treasury and 20 % to the era's reward pool.
 */
export type BoundaryFeePaidEvent = {
    assetId: number;
    value: bigint;
    fee: bigint;
};
