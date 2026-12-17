import type { PoolState } from '../../types';

type Enum<T extends string, V = undefined> = { type: T; value: V };

/** A pool as `NominationPools.BondedPools` stores it. */
export type RawBondedPool = {
    commission: {
        current?: [number, string];
        max?: number;
        change_rate?: { max_increase: number; min_delay: number };
        throttle_from?: number;
        claim_permission?: Enum<'Permissionless'> | Enum<'Account', string>;
    };
    member_counter: number;
    points: bigint | number | string;
    roles: {
        depositor: string;
        root?: string;
        nominator?: string;
        bouncer?: string;
    };
    state: Enum<PoolState>;
};
