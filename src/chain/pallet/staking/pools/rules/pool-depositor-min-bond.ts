import type { PoolsConfig } from '../types';

/**
 * What a pool's depositor keeps bonded after a partial unbond (`depositor_min_bond`):
 * the highest of the nominator, create and join minimums (the existential deposit is 0).
 */
export function poolDepositorMinBond(config: PoolsConfig, minNominatorBond: bigint): bigint {
    return [config.minCreateBond, config.minJoinBond].reduce(
        (a, b) => (a > b ? a : b),
        minNominatorBond
    );
}
