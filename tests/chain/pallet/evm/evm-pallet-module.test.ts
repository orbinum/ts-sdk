import { describe, expect, it, vi } from 'vitest';
import { EvmPalletModule, u256Limbs, virtualEvmTxHash } from '../../../../src/chain/pallet/evm';
import { fakeSubmitSigned } from '../../../helpers/fake-submit-signed';

/**
 * `EvmPalletModule`: `EVM.call` and `EVM.create` built with lowercased addresses, raw
 * input, U256 values as limbs, an empty access list and no authorizations; bad addresses
 * and gas limits refused before anything is signed. `u256Limbs`: least significant limb
 * first, nothing outside 256 bits.
 */
const SOURCE = '0x' + 'AB'.repeat(20);
const TARGET = '0x' + '12'.repeat(20);

function client() {
    const entry = (pallet: string, call: string) =>
        vi.fn((args: unknown) => ({
            decodedCall: { type: pallet, value: { type: call, value: args } },
            createAndSubmit: async () => ({
                txHash: '0x1',
                block: { hash: '0x2', number: 3 },
                ok: true,
            }),
        }));
    const call = entry('EVM', 'call');
    const create = entry('EVM', 'create');
    const substrate = {
        trackTx: <T>(p: Promise<T>) => p,
        submitSigned: fakeSubmitSigned,
        unsafe: { tx: { EVM: { call, create } } },
    };
    return { module: new EvmPalletModule(substrate as never), call, create };
}

describe('EvmPalletModule', () => {
    it('builds EVM.call for the source address', async () => {
        const { module, call } = client();
        await module.call(
            {
                source: SOURCE,
                target: TARGET,
                input: Uint8Array.of(1, 2),
                value: 5n,
                gasLimit: 21_000n,
                maxFeePerGas: 7n,
            },
            {} as never
        );
        expect(call.mock.calls[0]![0]).toEqual({
            source: SOURCE.toLowerCase(),
            target: TARGET,
            input: Uint8Array.of(1, 2),
            value: [5n, 0n, 0n, 0n],
            gas_limit: 21_000n,
            max_fee_per_gas: [7n, 0n, 0n, 0n],
            max_priority_fee_per_gas: undefined,
            nonce: undefined,
            access_list: [],
            authorization_list: [],
        });
    });

    it('builds EVM.create with the init code', async () => {
        const { module, create } = client();
        await module.create(
            {
                source: SOURCE,
                init: Uint8Array.of(0x60),
                gasLimit: 1n,
                maxFeePerGas: 1n,
                nonce: 2n,
            },
            {} as never
        );
        const args = create.mock.calls[0]![0] as {
            init: Uint8Array;
            value: bigint[];
            nonce: bigint[];
        };
        expect(args.init).toEqual(Uint8Array.of(0x60));
        expect(args.value).toEqual([0n, 0n, 0n, 0n]);
        expect(args.nonce).toEqual([2n, 0n, 0n, 0n]);
    });

    it('refuses a bad address or gas limit before signing', () => {
        const { module } = client();
        const gas = { gasLimit: 1n, maxFeePerGas: 1n };
        expect(() => module.call({ source: '0x12', target: TARGET, ...gas }, {} as never)).toThrow(
            /source/
        );
        expect(() => module.call({ source: SOURCE, target: 'nope', ...gas }, {} as never)).toThrow(
            /target/
        );
        expect(() =>
            module.call(
                { source: SOURCE, target: TARGET, gasLimit: 0n, maxFeePerGas: 1n },
                {} as never
            )
        ).toThrow(/gasLimit/);
        expect(() =>
            module.create(
                { source: SOURCE, init: new Uint8Array(), gasLimit: 1n << 64n, maxFeePerGas: 1n },
                {} as never
            )
        ).toThrow(/gasLimit/);
    });
});

describe('u256Limbs', () => {
    it('splits least significant first', () => {
        expect(u256Limbs((3n << 192n) | (2n << 64n) | 1n)).toEqual([1n, 2n, 0n, 3n]);
        expect(u256Limbs((1n << 256n) - 1n)).toEqual(Array(4).fill((1n << 64n) - 1n));
    });

    it('refuses negative values and values past 256 bits', () => {
        expect(() => u256Limbs(-1n)).toThrow(/256-bit/);
        expect(() => u256Limbs(1n << 256n)).toThrow(/256-bit/);
    });
});

describe('virtualEvmTxHash', () => {
    it('names the block, the index and the extrinsic hash, as the node RPC does', () => {
        const txHash = '0x' + 'ab'.repeat(32);
        expect(virtualEvmTxHash({ txHash, blockNumber: 0x01020304, blockIndex: 7 })).toBe(
            '0x6f726276' + '01020304' + '00000007' + 'ab'.repeat(20)
        );
        expect(virtualEvmTxHash({ txHash, blockNumber: 1 })).toBeNull();
    });
});
