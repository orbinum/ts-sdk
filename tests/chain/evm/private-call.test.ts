import { describe, it, expect, vi } from 'vitest';
import { estimatePrivateCallGas, simulatePrivateCall } from '../../../src/chain/evm';
import type { EvmClient } from '../../../src/chain/evm';

/**
 * Tests for simulatePrivateCall and estimatePrivateCallGas. The call account holds 0x5
 * already; the spend pays it the amount on top.
 */
const target = '0x' + 'aa'.repeat(20);
const account = '0x' + 'CC'.repeat(20);
const from = account.toLowerCase();
const balanceOf = (method: string) => (method === 'eth_getBalance' ? '0x5' : undefined);

describe('simulatePrivateCall', () => {
    it('calls each step from the account holding its balance and the amount, and reports reverts', async () => {
        const request = vi
            .fn()
            .mockResolvedValueOnce('0x5')
            .mockResolvedValueOnce('0x01')
            .mockRejectedValueOnce(new Error('EVM RPC [3]: execution reverted'));
        const evm = { request } as unknown as EvmClient;
        const steps = [
            { target, input: Uint8Array.from([1]), value: 2n },
            { target, input: new Uint8Array(), value: 0n },
        ];
        const results = await simulatePrivateCall(evm, account, steps, 10n);
        expect(results).toEqual([
            { ok: true, returnData: '0x01' },
            { ok: false, error: 'EVM RPC [3]: execution reverted' },
        ]);
        expect(request.mock.calls[0]).toEqual(['eth_getBalance', [from, 'latest']]);
        expect(request.mock.calls[1]).toEqual([
            'eth_call',
            [
                { from, to: target, data: '0x01', value: '0x2' },
                'latest',
                { [from]: { balance: '0xf' } },
            ],
        ]);
    });
});

describe('estimatePrivateCallGas', () => {
    it('finds the least gas each step succeeds with, from the account holding the amount', async () => {
        const needs = [50_000n, 300_000n];
        const request = vi.fn(async (method: string, params: unknown[]) => {
            if (balanceOf(method)) return balanceOf(method);
            const tx = params[0] as { to: string; gas: string };
            const need = tx.to === target ? needs[0]! : needs[1]!;
            if (BigInt(tx.gas) < need) throw new Error('out of gas');
            return '0x';
        });
        const evm = { request } as unknown as EvmClient;
        const other = '0x' + 'bb'.repeat(20);
        const steps = [
            { target, input: new Uint8Array(), value: 1n },
            { target: other, input: new Uint8Array(), value: 0n },
        ];
        const gas = await estimatePrivateCallGas(evm, account, steps, 10n);
        gas.forEach((g, i) => {
            if (!g.ok) throw new Error(g.error);
            expect(g.gas).toBeGreaterThanOrEqual(needs[i]!);
            expect(g.gas).toBeLessThanOrEqual(needs[i]! + needs[i]! / 32n);
        });
        expect(request.mock.calls.filter(([m]) => m === 'eth_getBalance')).toHaveLength(1);
        const [, [tx, block, override]] = request.mock.calls[1]!;
        expect(tx).toMatchObject({ from, gas: '0x1000000' });
        expect([block, override]).toEqual(['latest', { [from]: { balance: '0xf' } }]);
    });

    it('reports a step that fails even with the most gas', async () => {
        const evm = {
            request: vi
                .fn()
                .mockResolvedValueOnce('0x0')
                .mockRejectedValue(new Error('execution reverted')),
        } as unknown as EvmClient;
        const steps = [{ target, input: new Uint8Array(), value: 0n }];
        expect(await estimatePrivateCallGas(evm, account, steps, 0n)).toEqual([
            { ok: false, error: 'execution reverted' },
        ]);
    });
});
