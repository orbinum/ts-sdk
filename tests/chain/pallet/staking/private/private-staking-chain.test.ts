import { describe, expect, it } from 'vitest';
import {
    PrivateStakingModule,
    privateMemberAddress,
} from '../../../../../src/chain/pallet/staking/private';
import { poolAccounts } from '../../../../../src/chain/pallet/staking/pools';
import { protocolRefusal } from '../../../../../src/chain/refusal';
import { fakeNode, fakeSigner } from '../../../fake-node';

/**
 * Private staking against a node: what an entry and an exit are refused with before
 * any proof is built, the quote and exit state read from storage, and the root's
 * `setPrivate`, refused before signing unless the chain would take it.
 */
const ORB = 10n ** 18n;
const SIGNER = '5C62Ck4UrFPiBtoCmeSrgF7x9yv9mn38446dhCpsi2mLHiFT';
const OTHER = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const POOL = 3;
const MEMBER = privateMemberAddress(POOL);
const { bonded: BONDED, reward: REWARD } = poolAccounts(POOL);

type State = {
    pool?: object | undefined;
    privatePool?: object | undefined;
    member?: object | undefined;
    queue?: unknown[];
    minEntry?: bigint;
    poolsConfig?: Partial<Record<string, unknown>>;
    balance?: bigint;
    nominations?: { targets: string[] } | undefined;
    sweep?: object | undefined;
    hold?: number;
};

const bondedPool = (over: Partial<Record<string, unknown>> = {}) => ({
    commission: {},
    member_counter: 2,
    points: 1_000n * ORB,
    roles: { depositor: SIGNER, root: SIGNER, nominator: SIGNER, bouncer: SIGNER },
    state: { type: 'Open', value: undefined },
    ...over,
});

const privatePool = (over: Partial<Record<string, unknown>> = {}) => ({
    asset_id: 7,
    enabled: true,
    supply: 100n * ORB,
    compounded_era: 4,
    ...over,
});

function node(state: State = {}) {
    const has = (key: keyof State) => key in state;
    const config = {
        MinJoinBond: ORB,
        MinCreateBond: ORB,
        MaxPools: undefined,
        MaxPoolMembers: undefined,
        MaxPoolMembersPerPool: undefined,
        GlobalMaxCommission: undefined,
        CounterForBondedPools: 1,
        CounterForPoolMembers: 2,
        LastPoolId: 3,
        TotalValueLocked: 0n,
        ...state.poolsConfig,
    };
    return fakeNode({
        query: {
            'NominationPools.BondedPools': has('pool') ? state.pool : bondedPool(),
            'NominationPools.RewardPools': undefined,
            'NominationPools.Metadata': new Uint8Array(),
            'NominationPools.PoolMembers': (who: unknown) =>
                who === MEMBER ? (has('member') ? state.member : undefined) : undefined,
            ...Object.fromEntries(
                Object.entries(config).map(([k, v]) => [`NominationPools.${k}`, v])
            ),
            'Staking.Nominators': (who: unknown) =>
                who === BONDED ? (has('nominations') ? state.nominations : undefined) : undefined,
            'Staking.ActiveEra': { index: 5 },
            'Staking.MinNominatorBond': 10n * ORB,
            'Staking.AreNominatorsSlashable': false,
            'EraPruning.FastUnbond': [5, 28, 2],
            'System.Account': (who: unknown) =>
                who === REWARD
                    ? { data: { free: 0n, frozen: 0n } }
                    : { data: { free: 3n * ORB, frozen: 0n } },
            'PrivateStaking.Pools': has('privatePool') ? state.privatePool : privatePool(),
            'PrivateStaking.MinEntry': state.minEntry ?? ORB,
            'PrivateStaking.Sweeps': state.sweep,
            'PrivateStaking.EntryPoints': 0n,
            'PrivateStaking.Escrow': ORB,
            'PrivateStaking.EntryEscrow': 0n,
            'PrivateStaking.AssetPool': (asset: unknown) => (asset === 7 ? POOL : undefined),
            'PrivateStaking.SlashHolds': (pool: unknown) =>
                pool === POOL ? state.hold : undefined,
        },
        entries: {
            'PrivateStaking.Entries': state.queue ?? [],
            'PrivateStaking.Pools': [
                { keyArgs: [9], value: privatePool({ asset_id: 9 }) },
                { keyArgs: [POOL], value: privatePool() },
                { keyArgs: [4], value: undefined },
            ],
        },
        constants: {
            'NominationPools.MaxPointsToBalance': 10,
            'NominationPools.MaxUnbonding': 8,
            'PrivateStaking.VirtualOffset': ORB,
            'PrivateStaking.MaxQueue': 2,
            'PrivateStaking.MaxPages': 1,
            'PrivateStaking.MaxEntryWait': 4,
            'Balances.ExistentialDeposit': ORB,
            'Staking.BondingDuration': 28,
        },
        apis: {
            'ShieldedPoolRuntimeApi.storage_price': ORB / 1000n,
            'NominationPoolsApi.pool_balance': state.balance ?? 1_000n * ORB,
            'NominationPoolsApi.points_to_balance': (_id: unknown, points: unknown) => points,
            'NominationPoolsApi.pending_rewards': 2n * ORB,
        },
    });
}

const module = (state?: State) => new PrivateStakingModule(node(state).substrate);

describe('PrivateStakingModule.entryRefusal', () => {
    it('admits an entry the chain would take', async () => {
        expect(
            await module({ member: { points: 50n * ORB, unbonding_eras: [] } }).entryRefusal(
                POOL,
                2n * ORB
            )
        ).toBeNull();
    });

    it('names every refusal in the runtime’s order', async () => {
        expect(await module({ pool: undefined }).entryRefusal(POOL, ORB)).toBe('NoSuchPool');
        expect(await module().entryRefusal(POOL, ORB, 7)).toBe('WrongAsset');
        expect(await module({ privatePool: undefined }).entryRefusal(POOL, ORB)).toBe('NotPrivate');
        expect(
            await module({ privatePool: privatePool({ enabled: false }) }).entryRefusal(POOL, ORB)
        ).toBe('NotPrivate');
        expect(
            await module({
                privatePool: privatePool({
                    wind_down: { value: 1n, liquid: 0n, unlock_era: 9, withdrawn: false },
                }),
            }).entryRefusal(POOL, ORB)
        ).toBe('NotPrivate');
        expect(await module({ hold: 6 }).entryRefusal(POOL, ORB)).toBe('SlashPending');
        expect(
            await module({
                hold: 6,
                pool: bondedPool({ state: { type: 'Blocked', value: undefined } }),
            }).entryRefusal(POOL, ORB)
        ).toBe('SlashPending');
        expect(
            await module({
                pool: bondedPool({ state: { type: 'Blocked', value: undefined } }),
            }).entryRefusal(POOL, ORB)
        ).toBe('PoolNotOpen');
        expect(await module({ balance: 0n }).entryRefusal(POOL, ORB)).toBe('PoolSlashed');
        expect(await module({ balance: 100n * ORB }).entryRefusal(POOL, ORB)).toBe('PoolSlashed');
        expect(await module({ minEntry: 5n * ORB }).entryRefusal(POOL, ORB)).toBe('BelowMinimum');
    });

    it('applies the pool’s join minimum and member limits to the first private member only', async () => {
        expect(
            await module({ poolsConfig: { MinJoinBond: 5n * ORB } }).entryRefusal(POOL, 2n * ORB)
        ).toBe('BelowMinimum');
        expect(
            await module({ poolsConfig: { MaxPoolMembersPerPool: 2 } }).entryRefusal(POOL, 2n * ORB)
        ).toBe('TooManyMembers');
        expect(
            await module({ poolsConfig: { MaxPoolMembers: 2 } }).entryRefusal(POOL, 2n * ORB)
        ).toBe('TooManyMembers');
        expect(
            await module({
                member: { points: 50n * ORB, unbonding_eras: [] },
                poolsConfig: { MinJoinBond: 5n * ORB, MaxPoolMembersPerPool: 2 },
            }).entryRefusal(POOL, 2n * ORB)
        ).toBeNull();
    });

    it('takes entries again from the era a slash hold ends', async () => {
        const member = { points: 50n * ORB, unbonding_eras: [] };
        expect(await module({ member, hold: 5 }).entryRefusal(POOL, 2n * ORB)).toBeNull();
        expect(await module({ member, hold: 3 }).entryRefusal(POOL, 2n * ORB)).toBeNull();
    });

    it('refuses an entry when this era’s queue is full', async () => {
        const full = [{ keyArgs: [POOL, [5, 0]], value: [1, 2] }];
        expect(await module({ queue: full }).entryRefusal(POOL, 2n * ORB)).toBe('QueueFull');
    });
});

describe('PrivateStakingModule reads', () => {
    it('reads the private side of a pool, every pool and a share asset’s pool', async () => {
        const m = module();
        expect(await m.pool(POOL)).toEqual({
            poolId: POOL,
            assetId: 7,
            enabled: true,
            supply: 100n * ORB,
            compoundedEra: 4,
            windDown: null,
        });
        expect((await m.pools()).map((p) => p.poolId)).toEqual([POOL, 9]);
        expect(await m.poolOfAsset(7)).toBe(POOL);
        expect(await m.poolOfAsset(8)).toBeNull();
        expect(await m.minEntry()).toBe(ORB);
        expect(m.memberAddress(POOL)).toBe(MEMBER);
        expect(await m.maxEntryWait()).toBe(4);
        expect(await m.slashHold(POOL)).toBeNull();
        expect(await module({ hold: 9 }).slashHold(POOL)).toBe(9);
    });

    it('prices shares from the member’s points and the rewards not compounded yet', async () => {
        const quote = await module({ member: { points: 50n * ORB, unbonding_eras: [] } }).quote(
            POOL
        );
        expect(quote).toEqual({
            poolId: POOL,
            assetId: 7,
            supply: 100n * ORB,
            netValue: 50n * ORB,
            uncompounded: 2n * ORB + 3n * ORB - 2n * ORB,
            virtualOffset: ORB,
            windDown: null,
        });
        expect(await module({ privatePool: undefined }).quote(POOL)).toBeNull();
    });

    it('refuses pool ids that are not u32 before reading', async () => {
        await expect(module().pool(-1)).rejects.toThrow(/u32/);
        await expect(module().poolOfAsset(2 ** 32)).rejects.toThrow(/u32/);
    });
});

describe('PrivateStakingModule.exitRefusal', () => {
    const member = { points: 50n * ORB, unbonding_eras: [[9, 1n]] };

    it('admits an exit within the rules and names the first rule it breaks', async () => {
        const m = module({ member });
        expect(await m.exitRefusal(POOL, 10n * ORB, ORB / 100n, ORB)).toBeNull();
        expect(await m.exitRefusal(POOL, 0n, 0n, 0n)).toBe('NothingToRedeem');
        expect(await m.exitRefusal(POOL, 200n * ORB, 0n, 0n)).toBe('SharesExceedSupply');
        expect(await m.exitRefusal(POOL, 10n * ORB, ORB / 100n, 1_000n * ORB)).toBe(
            'BelowMinimumOutput'
        );
    });

    it('is NoSuchPool when the pool is not private or gone', async () => {
        expect(await module({ privatePool: undefined }).exitRefusal(POOL, ORB, 0n, 0n)).toBe(
            'NoSuchPool'
        );
        expect(await module({ pool: undefined }).exitRefusal(POOL, ORB, 0n, 0n)).toBe('NoSuchPool');
    });
});

describe('PrivateStakingModule.setPrivate', () => {
    it('submits the root’s switch, by the runtime’s argument names', async () => {
        const { substrate, sent } = node();
        const result = await new PrivateStakingModule(substrate).setPrivate(
            POOL,
            false,
            fakeSigner
        );
        expect(result.ok).toBe(true);
        expect(sent).toEqual([
            { call: 'PrivateStaking.set_private', args: { pool_id: POOL, enabled: false } },
        ]);
    });

    it('refuses before signing what the chain would refuse', async () => {
        const refusal = async (state: State, enabled: boolean) => {
            const { substrate, sent } = node(state);
            const error = await new PrivateStakingModule(substrate)
                .setPrivate(POOL, enabled, fakeSigner)
                .catch((e: unknown) => e);
            expect(sent).toEqual([]);
            return protocolRefusal(error)?.reason;
        };
        expect(await refusal({ pool: undefined }, true)).toBe('NoSuchPool');
        expect(
            await refusal({ pool: bondedPool({ roles: { depositor: OTHER, root: OTHER } }) }, true)
        ).toBe('NotRoot');
        expect(
            await refusal(
                { pool: bondedPool({ state: { type: 'Destroying', value: undefined } }) },
                true
            )
        ).toBe('PoolNotOpen');
        expect(await refusal({ privatePool: undefined }, false)).toBe('NotPrivate');
        expect(await refusal({ sweep: { remaining: 1n } }, true)).toBe('PoolNotOpen');
        expect(await refusal({ sweep: { remaining: 1n } }, false)).toBe('PoolNotOpen');
    });

    it('refuses malformed arguments outright', async () => {
        await expect(module().setPrivate(-1, true, fakeSigner)).rejects.toThrow(/u32/);
        await expect(module().setPrivate(POOL, 'yes' as never, fakeSigner)).rejects.toThrow(
            /boolean/
        );
    });
});
