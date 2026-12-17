/** `nominationPools.create`'s parameters: the first bond and the three roles. */
export interface CreatePoolParams {
    amount: bigint;
    root: string;
    nominator: string;
    bouncer: string;
}
