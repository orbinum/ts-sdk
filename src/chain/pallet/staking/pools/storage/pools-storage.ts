import type { ClaimPermission } from '../types';
import type { RawBondedPool, RawMember, RawRewardPool } from './raw';

type Enum<T extends string, V = undefined> = { type: T; value: V };
type Num = bigint | number | string;
type At = { at: 'best' };
type Value<T> = { getValue(at?: At): Promise<T> };
type StorageMap<K extends unknown[], T> = {
    getValue(...args: [...K, At?]): Promise<T>;
    getEntries(at?: At): Promise<{ keyArgs: K; value: T }[]>;
};

/** The slice of PAPI's untyped API the pool reads use, so a renamed item fails here rather than at every call site. */
export type PoolsStorage = {
    query: {
        NominationPools: {
            MinJoinBond: Value<Num>;
            MinCreateBond: Value<Num>;
            MaxPools: Value<number | undefined>;
            MaxPoolMembers: Value<number | undefined>;
            MaxPoolMembersPerPool: Value<number | undefined>;
            GlobalMaxCommission: Value<number | undefined>;
            CounterForBondedPools: Value<number>;
            CounterForPoolMembers: Value<number>;
            LastPoolId: Value<number>;
            TotalValueLocked: Value<Num>;
            BondedPools: StorageMap<[number], RawBondedPool | undefined>;
            RewardPools: StorageMap<[number], RawRewardPool | undefined>;
            Metadata: StorageMap<[number], Uint8Array>;
            PoolMembers: StorageMap<[string], RawMember | undefined>;
            ClaimPermissions: StorageMap<[string], Enum<ClaimPermission>>;
        };
        Staking: {
            Nominators: StorageMap<[string], { targets: string[] } | undefined>;
            UnappliedSlashes: StorageMap<
                [number, [string, number, number]],
                { validator: string; others: [string, Num][] } | undefined
            >;
            CancelledSlashes: StorageMap<[number], [string, number][]>;
        };
        System: {
            Number: Value<number>;
            Account: StorageMap<[string], { data: { free: Num; frozen: Num } }>;
        };
    };
    apis: {
        NominationPoolsApi: {
            pool_accounts(poolId: number, at?: At): Promise<[string, string]>;
            pool_balance(poolId: number, at?: At): Promise<Num>;
            points_to_balance(poolId: number, points: bigint, at?: At): Promise<Num>;
            pending_rewards(who: string, at?: At): Promise<Num>;
            member_total_balance(who: string, at?: At): Promise<Num>;
        };
    };
};
