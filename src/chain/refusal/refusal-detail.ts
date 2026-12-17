/**
 * The numbers behind a refusal (accounts as given, amounts in planck): the `targets`
 * or `nominators` at fault, the `minimum` not met, a commission `bound` in Perbill
 * parts, what would be `left` bonded and the `role` it falls short for, the `field`
 * checked, and the `poolId`.
 */
export interface RefusalDetail {
    targets?: string[];
    nominators?: string[];
    minimum?: bigint;
    bound?: number;
    left?: bigint;
    role?: 'nominator' | 'validator';
    field?: string;
    poolId?: number;
}
