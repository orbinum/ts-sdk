import { describe, expect, it, vi } from 'vitest';
import type { SignerTxCreator as SubstrateSigner } from 'polkadot-api/tx-creator';
import { accountBalanceOf } from '../../src/chain/pallet/balances/account-balance-of';
import { u128FromNode } from '../../src/chain/pallet/shared';
import { readBoundaryFee, readFeeParameters } from '../../src/chain/pallet/shielded-pool/storage';
import { readSlashHold } from '../../src/chain/pallet/staking/private/storage';
import type { SubstrateClient } from '../../src/chain/substrate/client';
import { toTxResult } from '../../src/chain/tx';
import { genesisGuarded } from '../../src/chain/tx/submit';

/** What the chain clients refuse from a faulty node or a careless caller: out-of-range answers and arguments, a reverted EVM call reported as done, a transaction text for another chain. */
const poolApi = (api: Record<string, unknown>) =>
    ({ unsafe: { apis: { ShieldedPoolRuntimeApi: api } } }) as unknown as SubstrateClient;

describe('u128FromNode', () => {
    it('takes a u128 as bigint, safe number or decimal text, and nothing else', () => {
        expect(u128FromNode(5n, 'x')).toBe(5n);
        expect(u128FromNode(5, 'x')).toBe(5n);
        expect(u128FromNode('5', 'x')).toBe(5n);
        for (const bad of [-1n, 2n ** 128n, 1.5, '0x5', '-5', ' 5', null, {}]) {
            expect(() => u128FromNode(bad, 'x')).toThrow(/u128/);
        }
    });
});

describe('fee reads', () => {
    it('refuse a boundary fee above 100 %', async () => {
        const client = poolApi({
            fee_parameters: vi.fn().mockResolvedValue({
                storage_weight: 1n,
                boundary_fee: 1_000_001,
                boundary_fee_cap: 1n,
            }),
        });
        await expect(readFeeParameters(client)).rejects.toThrow(/100 %/);
    });

    it('refuse a boundary fee larger than the amount', async () => {
        const client = poolApi({ boundary_fee: vi.fn().mockResolvedValue(11n) });
        await expect(readBoundaryFee(client, 0, 10n)).rejects.toThrow(/more than the amount/);
    });
});

describe('readSlashHold', () => {
    it('refuses a pool id that is not a u32 before asking', async () => {
        const getValue = vi.fn();
        const client = {
            unsafe: { query: { PrivateStaking: { SlashHolds: { getValue } } } },
        } as unknown as SubstrateClient;
        await expect(readSlashHold(client, 2 ** 32 + 3)).rejects.toThrow(/u32/);
        await expect(readSlashHold(client, 1.5)).rejects.toThrow(/u32/);
        expect(getValue).not.toHaveBeenCalled();
    });
});

describe('accountBalanceOf', () => {
    it('refuses an amount a node could not hold', () => {
        expect(() => accountBalanceOf({ nonce: 0, data: { free: '-1', reserved: 0 } })).toThrow(
            /u128/
        );
    });
});

describe('toTxResult', () => {
    const payload = (event: unknown) =>
        ({
            txHash: '0x01',
            block: { hash: '0x02', number: 7, index: 1 },
            ok: true,
            events: [event],
        }) as never;

    it('reports a reverted EVM call or deploy as not ok', () => {
        expect(
            toTxResult(payload({ type: 'EVM', value: { type: 'ExecutedFailed', value: {} } }))
        ).toMatchObject({ ok: false, error: 'EVM.ExecutedFailed' });
        expect(
            toTxResult(payload({ type: 'EVM', value: { type: 'CreatedFailed', value: {} } }))
        ).toMatchObject({ ok: false, error: 'EVM.CreatedFailed' });
        expect(
            toTxResult(payload({ type: 'EVM', value: { type: 'Executed', value: {} } })).ok
        ).toBe(true);
    });
});

describe('genesisGuarded', () => {
    it('holds a signer’s signTransactionText to the expected chain', async () => {
        const expected = '0x' + 'aa'.repeat(32);
        const signTransactionText = vi.fn(async () => Uint8Array.of(1));
        const signer = Object.assign(vi.fn(), {
            signTransactionText,
        }) as unknown as SubstrateSigner;
        const guarded = genesisGuarded(signer, expected) as unknown as {
            signTransactionText: (b: Uint8Array) => Promise<Uint8Array>;
        };
        const text = (genesis: string) =>
            new TextEncoder().encode(`Orbinum transaction\nchain: ${genesis}\naction: X`);
        await expect(guarded.signTransactionText(text('0x' + 'bb'.repeat(32)))).rejects.toThrow(
            /another chain/
        );
        expect(signTransactionText).not.toHaveBeenCalled();
        await guarded.signTransactionText(text(expected));
        expect(signTransactionText).toHaveBeenCalledTimes(1);
    });
});
