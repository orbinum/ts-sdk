/** A wind-down as `PrivateStaking.Pools` stores it. */
export type RawWindDown = {
    value: bigint | number | string;
    liquid: bigint | number | string;
    unlock_era: number;
    withdrawn: boolean;
};
