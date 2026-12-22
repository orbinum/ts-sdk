import { describe, expect, it, vi } from 'vitest';
import {
    decodeAccountInfo,
    readAccountBalance,
    systemAccountKey,
    watchAccountBalance,
} from '../../../../src/chain/pallet/balances';

/**
 * Tests for the `System.Account` reads: the storage key, its decoding, the HTTP read and
 * the watch.
 *
 * `INFO`: what a dev node answered for an account with nonce 2 and 982.999… ORB free.
 */
const ALICE = '5GrwvaEF5zXb26Fz9rcQpDWS57CtERHpNehXCPcNoHGKutQY';
const ALICE_KEY =
    '0x26aa394eea5630e07c48ae0c9558cef7b99d880ec681799c0cf30e8886371da9de1e86a9a8c739864cf3cc5ec2bea59fd43593c715fdd31c61141abd04a99fd6822c8558854ccde39a5684e7a56da27d';
const INFO =
    '0x02000000000000000100000000000000cf73a7a99d70db493500000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000080';

describe('systemAccountKey', () => {
    it('is the prefix, then Blake2_128Concat of the account id', () => {
        expect(systemAccountKey(ALICE)).toBe(ALICE_KEY);
    });

    it('takes AccountId32 hex as the same account', () => {
        const hex = '0x' + ALICE_KEY.slice(-64);
        expect(systemAccountKey(hex)).toBe(ALICE_KEY);
    });

    it('refuses what is not an account address', () => {
        expect(() => systemAccountKey('nope')).toThrow(TypeError);
    });
});

describe('decodeAccountInfo', () => {
    it('reads the nonce and the balance out of an AccountInfo', () => {
        expect(decodeAccountInfo(INFO)).toEqual({
            free: 982999407113733108687n,
            reserved: 0n,
            frozen: 0n,
            nonce: 2,
        });
    });

    it('an account never seen is zero', () => {
        expect(decodeAccountInfo(null)).toEqual({ free: 0n, reserved: 0n, frozen: 0n, nonce: 0 });
    });

    it('refuses an answer that is not an AccountInfo', () => {
        expect(() => decodeAccountInfo('0x1234')).toThrow(/not an AccountInfo/);
    });
});

describe('readAccountBalance', () => {
    it('reads System.Account at the best block with one state_getStorage', async () => {
        const request = vi.fn(async () => INFO);
        const balance = await readAccountBalance({ request } as never, ALICE);
        expect(request).toHaveBeenCalledWith('state_getStorage', [ALICE_KEY]);
        expect(balance.free).toBe(982999407113733108687n);
    });

    it('passes a failed read on', async () => {
        const request = vi.fn(async () => {
            throw new Error('node down');
        });
        await expect(readAccountBalance({ request } as never, ALICE)).rejects.toThrow('node down');
    });
});

describe('watchAccountBalance', () => {
    function substrate() {
        let observer!: { next(c: { value: unknown }): void; error(e: unknown): void };
        const unsubscribe = vi.fn();
        const watchValue = vi.fn(() => ({
            subscribe: (o: typeof observer) => {
                observer = o;
                return { unsubscribe };
            },
        }));
        const client = { unsafe: { query: { System: { Account: { watchValue } } } } };
        return { client: client as never, watchValue, unsubscribe, push: () => observer };
    }

    it('watches at the best block and pushes each balance', () => {
        const { client, watchValue, push } = substrate();
        const seen: bigint[] = [];
        watchAccountBalance(client, ALICE, (b) => seen.push(b.free));
        expect(watchValue).toHaveBeenCalledWith(ALICE, { at: 'best' });
        push().next({ value: { nonce: 1, data: { free: 5n, reserved: 0n, frozen: 0n } } });
        push().next({ value: { nonce: 2, data: { free: '7', reserved: 0, frozen: 0 } } });
        expect(seen).toEqual([5n, 7n]);
    });

    it('reports a broken subscription and stops when asked', () => {
        const { client, unsubscribe, push } = substrate();
        const onError = vi.fn();
        const stop = watchAccountBalance(client, ALICE, () => {}, onError);
        push().error(new Error('ws closed'));
        expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'ws closed' }));
        stop();
        expect(unsubscribe).toHaveBeenCalledTimes(1);
    });
});
