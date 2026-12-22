/**
 * The slice of PAPI's untyped API the staking reads use, so a renamed item fails here
 * rather than at every call site. Binary values are `0x` hex, or an object that renders
 * as one; `EraPruning.FastUnbond` holds the active era it was worked out for, the
 * bonding duration used, and the result.
 */
type Bin = string | { asHex(): string };
type Enum<T extends string, V = undefined> = { type: T; value: V };
type Num = bigint | number | string;
type At = { at: 'best' };

export type StakingStorage = {
    query: {
        Staking: {
            Ledger: {
                getValue(
                    stash: string,
                    at?: At
                ): Promise<
                    | {
                          total: Num;
                          active: Num;
                          unlocking: { value: Num; era: number }[];
                      }
                    | undefined
                >;
            };
            Payee: {
                getValue(
                    stash: string,
                    at?: At
                ): Promise<
                    | Enum<
                          'Staked' | 'Stash' | 'Controller' | 'Account' | 'None',
                          string | undefined
                      >
                    | undefined
                >;
            };
            Nominators: {
                getValue(
                    stash: string,
                    at?: At
                ): Promise<{ targets: string[]; submitted_in: number } | undefined>;
            };
            Validators: {
                getValue(stash: string, at?: At): Promise<{ commission: number; blocked: boolean }>;
            };
            ActiveEra: {
                getValue(at?: At): Promise<{ index: number; start?: Num } | undefined>;
            };
            CurrentEra: { getValue(): Promise<number | undefined> };
            MinNominatorBond: { getValue(at?: At): Promise<Num> };
            MinValidatorBond: { getValue(at?: At): Promise<Num> };
            AreNominatorsSlashable: { getValue(at?: At): Promise<boolean> };
            MinCommission: { getValue(): Promise<number> };
            MaxCommission: { getValue(at?: At): Promise<number> };
            ErasRewardPoints: {
                getValue(era: number): Promise<{ total: number; individual: [string, number][] }>;
            };
            ErasStakersOverview: {
                getValue(
                    era: number,
                    stash: string
                ): Promise<
                    | {
                          total: Num;
                          own: Num;
                          nominator_count: number;
                          page_count: number;
                      }
                    | undefined
                >;
            };
            ErasStakersPaged: {
                getValue(
                    era: number,
                    stash: string,
                    page: number
                ): Promise<{ others: { who: string; value: Num }[] } | undefined>;
            };
        };
        Session: {
            NextKeys: {
                getValue(stash: string, at?: At): Promise<{ aura: Bin; grandpa: Bin } | undefined>;
            };
        };
        ValidatorSet: {
            Mode: { getValue(at?: At): Promise<Enum<'Permissioned' | 'Open'>> };
            ApprovedValidators: { getValue(at?: At): Promise<string[]> };
            Bans: {
                getValue(
                    who: string,
                    at?: At
                ): Promise<Enum<'Until', number> | Enum<'Permanent'> | undefined>;
            };
        };
        EraPruning: {
            FastUnbond: {
                getValue(at?: At): Promise<[number, number, number] | undefined>;
            };
        };
        System: {
            Number: { getValue(at?: At): Promise<number> };
            Account: {
                getValue(who: string, at?: At): Promise<{ data: { free: Num } }>;
            };
        };
    };
    constants: {
        System: { Version(): Promise<{ spec_name: string }> };
        Staking: {
            BondingDuration(): Promise<number>;
            HistoryDepth(): Promise<number>;
            SessionsPerEra(): Promise<number>;
        };
    };
    apis: {
        StakingApi: {
            pending_rewards(era: number, account: string, at?: At): Promise<boolean>;
            nominations_quota(balance: bigint): Promise<number>;
        };
    };
};
