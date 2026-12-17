/** `shieldedPool.claimFees`: the asset the signer's own pending spend fees accrued in, and the amount to claim, at most those fees, paid out publicly. */
export type ClaimFeesParams = {
    assetId: number;
    amount: bigint;
};
