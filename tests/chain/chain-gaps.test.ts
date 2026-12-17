import { describe, expect, it, vi } from 'vitest';
import { encodeAbiUint256, getPrecompileLabel, PRECOMPILE_ADDR } from '../../src/chain/evm';
import { revertDetail, waitForReceipt } from '../../src/chain/evm/client/receipt';
import { poolRejectionName } from '../../src/chain/pallet/shielded-pool';
import { StakingModule } from '../../src/chain/pallet/staking/direct';
import { NominationPoolsModule } from '../../src/chain/pallet/staking/pools';
import { protocolRefusal } from '../../src/chain/refusal';
import { ChainModule } from '../../src/chain/rpc';
import { getEcdsaTextSigner } from '../../src/chain/substrate';
import { recoveredTxResult } from '../../src/chain/tx';
import { fakeNode, fakeSigner } from './fake-node';

/**
 * Chain paths no other suite reaches: a validator's era points, exposure and backers;
 * creating a pool under a freed id; why a mined transaction reverted; the pool's named
 * admission refusals; a recovered result; the EVM signer's account; and the small ABI
 * and precompile helpers.
 */
const V = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const N1 = '5FHneW46xGXgs5mUiveU4sbTyGBzmstUspZC92UhjJM694ty';

describe('StakingModule era reads', () => {
    const { substrate } = fakeNode({
        query: {
            'Staking.ErasRewardPoints': { total: 30, individual: [[V, 20]] },
            'Staking.ErasStakersOverview': (era: unknown) =>
                era === 4
                    ? { total: 300n, own: 100n, nominator_count: 2, page_count: 2 }
                    : undefined,
            'Staking.ErasStakersPaged': (_era: unknown, _stash: unknown, page: unknown) =>
                page === 0
                    ? { others: [{ who: N1, value: 150n }] }
                    : { others: [{ who: V, value: 50n }] },
        },
        apis: { 'StakingApi.nominations_quota': 16 },
    });
    const staking = new StakingModule(substrate);

    it('reads era points, 0 for a validator that earned none', async () => {
        expect(await staking.eraPoints(4, V)).toEqual({ points: 20, total: 30 });
        expect(await staking.eraPoints(4, N1)).toEqual({ points: 0, total: 30 });
    });

    it('reads an exposure and every page of backers, none when not elected', async () => {
        expect(await staking.exposure(4, V)).toEqual({
            total: 300n,
            own: 100n,
            nominatorCount: 2,
            pageCount: 2,
        });
        expect(await staking.nominatorsOf(4, V)).toEqual([
            { who: N1, value: 150n },
            { who: V, value: 50n },
        ]);
        expect(await staking.exposure(5, V)).toBeNull();
        expect(await staking.nominatorsOf(5, V)).toEqual([]);
        expect(await staking.nominationsQuota(10n)).toBe(16);
    });

    it('refuses an account that is not an address before reading', async () => {
        await expect(staking.exposure(4, 'nope')).rejects.toThrow(/not an account address/);
    });
});

describe('NominationPoolsModule.createWithPoolId', () => {
    const params = { amount: 10n ** 18n, root: V, nominator: V, bouncer: V };
    const node = (existing: boolean) =>
        fakeNode({
            query: {
                'NominationPools.BondedPools': existing
                    ? {
                          commission: {},
                          member_counter: 1,
                          points: 1n,
                          roles: { depositor: V },
                          state: { type: 'Open' },
                      }
                    : undefined,
                'NominationPools.RewardPools': undefined,
                'NominationPools.Metadata': new Uint8Array(),
                'NominationPools.GlobalMaxCommission': undefined,
                'Staking.Nominators': undefined,
                'System.Account': { data: { free: 0n, frozen: 0n } },
                ...Object.fromEntries(
                    [
                        ['MinJoinBond', 1n],
                        ['MinCreateBond', 1n],
                        ['MaxPools', undefined],
                        ['MaxPoolMembers', undefined],
                        ['MaxPoolMembersPerPool', undefined],
                        ['CounterForBondedPools', 1],
                        ['CounterForPoolMembers', 1],
                        ['LastPoolId', 5],
                        ['TotalValueLocked', 0n],
                    ].map(([k, v]) => [`NominationPools.${k}`, v])
                ),
            },
            apis: { 'NominationPoolsApi.pool_balance': 0n },
        });

    it('creates under a freed id', async () => {
        const { substrate, sent } = node(false);
        await new NominationPoolsModule(substrate).createWithPoolId(params, 3, fakeSigner);
        expect(sent[0]).toEqual({
            call: 'NominationPools.create_with_pool_id',
            args: { amount: params.amount, root: V, nominator: V, bouncer: V, pool_id: 3 },
        });
    });

    it('refuses an id in use or never issued, before signing', async () => {
        const reason = async (existing: boolean, id: number) => {
            const { substrate, sent } = node(existing);
            const error = await new NominationPoolsModule(substrate)
                .createWithPoolId(params, id, fakeSigner)
                .catch((e: unknown) => e);
            expect(sent).toEqual([]);
            return protocolRefusal(error)?.reason;
        };
        expect(await reason(true, 3)).toBe('PoolIdInUse');
        expect(await reason(false, 6)).toBe('InvalidPoolId');
    });
});

describe('revertDetail and a reverted receipt', () => {
    const source = (over: Partial<Record<string, unknown>> = {}) => ({
        request: vi.fn(async () => {
            throw new Error('execution reverted: no allowance');
        }),
        getTransactionReceipt: vi.fn(async () => ({
            status: '0x0',
            transactionHash: '0x1',
            blockNumber: '0x5',
        })),
        getTransactionByHash: vi.fn(async () => ({ from: '0xa', to: '0xb', input: '0x1234' })),
        ...over,
    });

    it('prefers the node’s own revert reason', async () => {
        expect(await revertDetail(source(), '0x1', { revertReason: 'out of gas' })).toBe(
            ' | revertReason: out of gas'
        );
    });

    it('replays the call at its block for the revert data', async () => {
        const s = source();
        expect(await revertDetail(s, '0x1', { blockNumber: '0x5' })).toBe(
            ' | eth_call: execution reverted: no allowance'
        );
        expect(s.request).toHaveBeenCalledWith('eth_call', [
            { from: '0xa', to: '0xb', data: '0x1234' },
            '0x5',
        ]);
    });

    it('is empty when neither can be read', async () => {
        expect(
            await revertDetail(source({ getTransactionByHash: vi.fn(async () => null) }), '0x1', {})
        ).toBe('');
        expect(
            await revertDetail(
                source({ getTransactionByHash: vi.fn(async () => ({ from: '0xa' })) }),
                '0x1',
                {}
            )
        ).toBe('');
    });

    it('makes waitForReceipt throw with the reason and the receipt', async () => {
        await expect(
            waitForReceipt(source(), '0x1', { intervalMs: 1, timeoutMs: 50 })
        ).rejects.toThrow(/reverted on-chain: 0x1 \| eth_call: execution reverted/);
    });
});

describe('small helpers', () => {
    it('names the pool admission refusals inside a raw error', () => {
        expect(poolRejectionName('Invalid Transaction: Custom error: 1')).toBe('UnknownRoot');
        expect(poolRejectionName('Custom(14)')).toBe('InvalidAction');
        expect(poolRejectionName('Custom error: 99')).toBeNull();
        expect(poolRejectionName('nothing here')).toBeNull();
    });

    it('builds a recovered result with the captured hash and empty block details', () => {
        expect(recoveredTxResult('0xabc')).toEqual({
            txHash: '0xabc',
            blockHash: '',
            blockNumber: 0,
            ok: true,
        });
        expect(recoveredTxResult().txHash).toBe('');
    });

    it('asks the node whether an account validates', async () => {
        const request = vi.fn(async () => true);
        expect(await new ChainModule({ request: request as never }).isValidator(V)).toBe(true);
        expect(request).toHaveBeenCalledWith('chain_isValidator', [V]);
    });

    it('encodes a uint256 word and labels known precompiles', () => {
        expect(encodeAbiUint256(255n)).toBe('0'.repeat(62) + 'ff');
        expect(getPrecompileLabel(PRECOMPILE_ADDR.BALANCES.toUpperCase().replace('0X', '0x'))).toBe(
            'Balances'
        );
        expect(getPrecompileLabel('0x0000000000000000000000000000000000000801')).toBeNull();
        expect(getPrecompileLabel('0x' + '12'.repeat(20))).toBeNull();
        expect(getPrecompileLabel(undefined)).toBeNull();
    });
});

describe('getEcdsaTextSigner', () => {
    it('signs for the account the EVM address maps to, its raw bytes through personal_sign', async () => {
        const evm = '0x' + 'ab'.repeat(20);
        const sign = vi.fn(async () => '0x' + '11'.repeat(65));
        const signer = getEcdsaTextSigner(evm, sign);
        expect(Array.from(signer.publicKey)).toEqual([
            ...Array(20).fill(0xab),
            ...Array(12).fill(0),
        ]);
        await signer.signBytes(Uint8Array.from([1, 2]));
        expect(sign).toHaveBeenCalled();
    });

    it('never signs a transaction text as raw bytes', async () => {
        const sign = vi.fn(async () => '0x' + '11'.repeat(65));
        const signer = getEcdsaTextSigner('0x' + 'ab'.repeat(20), sign);
        const text = new TextEncoder().encode('Orbinum transaction\nchain: 0x00\naction: x');
        await expect(signer.signBytes(text)).rejects.toThrow(/transaction text/);
        expect(sign).not.toHaveBeenCalled();
    });

    it('refuses anything but a 0x EVM address', () => {
        expect(() => getEcdsaTextSigner('0x' + 'ab'.repeat(19), vi.fn())).toThrow(/EVM address/);
        expect(() => getEcdsaTextSigner(V, vi.fn())).toThrow(/EVM address/);
    });
});
