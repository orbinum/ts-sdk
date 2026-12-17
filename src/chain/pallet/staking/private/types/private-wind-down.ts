/**
 * A destroying pool's shares, fixed in value once its private member has unbonded:
 * `value` is what the shares left are worth in planck, `liquid` the part already liquid
 * in the private member's account, `unlockEra` when the unbonded rest unlocks, and
 * `withdrawn` whether it was withdrawn (`value` is then all liquid).
 */
export type PrivateWindDown = {
    value: bigint;
    liquid: bigint;
    unlockEra: number;
    withdrawn: boolean;
};
