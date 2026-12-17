/** A membership as `NominationPools.PoolMembers` stores it. */
export type RawMember = {
    pool_id: number;
    points: bigint | number | string;
    unbonding_eras: [number, bigint | number | string][];
};
