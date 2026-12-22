import type { RawPrivatePool } from './raw';

type Num = bigint | number | string;
type At = { at: 'best' };
type Value<T> = { getValue(at?: At): Promise<T> };
type StorageMap<K extends unknown[], T> = {
    getValue(...args: [...K, At?]): Promise<T>;
    getEntries(at?: At): Promise<{ keyArgs: K; value: T }[]>;
};

/** The storage and constants private staking reads, through PAPI's untyped API. */
export type PrivateStakingStorage = {
    query: {
        PrivateStaking: {
            Pools: StorageMap<[number], RawPrivatePool | undefined>;
            AssetPool: StorageMap<[number], number | undefined>;
            EntryPoints: StorageMap<[number], Num>;
            Escrow: StorageMap<[number], Num>;
            EntryEscrow: StorageMap<[number], Num>;
            Entries: {
                getEntries(
                    poolId: number,
                    at?: At
                ): Promise<{ keyArgs: [number, [number, number]]; value: unknown[] }[]>;
            };
            MinEntry: Value<Num>;
            Sweeps: StorageMap<[number], unknown>;
            SlashHolds: StorageMap<[number], number | undefined>;
        };
        NominationPools: {
            PoolMembers: StorageMap<
                [string],
                { points: Num; unbonding_eras: [number, Num][] } | undefined
            >;
        };
        Staking: {
            ActiveEra: Value<{ index: number } | undefined>;
            MinNominatorBond: Value<Num>;
        };
        System: {
            Account: {
                getValue(who: string, at?: At): Promise<{ data: { free: Num } }>;
            };
        };
    };
    constants: {
        Balances: { ExistentialDeposit(): Promise<Num> };
        PrivateStaking: {
            VirtualOffset(): Promise<Num>;
            MaxQueue(): Promise<number>;
            MaxPages(): Promise<number>;
            MaxEntryWait(): Promise<number>;
        };
        NominationPools: {
            MaxUnbonding(): Promise<number>;
            MaxPointsToBalance(): Promise<number>;
        };
    };
};
