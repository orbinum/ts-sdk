import { afterEach, describe, expect, it, vi } from 'vitest';
import { handle } from '../../wasm/handle';
import {
    commitmentLeafIndexKey,
    commitmentMemoKey,
    encodeCommitmentMemo,
} from '../../src/protocol/chain-lookup';
import {
    ALICE,
    BOB,
    PAID_COMMITMENT,
    PAID_MEMO,
    PAID_PROOF,
    PAID_VALUE,
    WRONG_KEY_PROOF,
} from '../helpers/pq-payment';

/**
 * `orbinum-verify.wasm`'s logic (`wasm/handle.ts`) and its stdin/stdout glue
 * (`wasm/main.ts`), run here as TypeScript: the module adds nothing but I/O, so
 * what passes here is what a Python or Go backend gets.
 */
const VALUE = PAID_VALUE.toString();
const request = (overrides: Record<string, unknown> = {}) => ({
    proof: PAID_PROOF,
    ...BOB,
    value: VALUE,
    assetId: '0',
    ...overrides,
});

describe('handle (the module’s answer)', () => {
    it('a valid proof comes with the leaf and memo keys to read, and the memo to expect', () => {
        expect(handle(request())).toEqual({
            ok: true,
            payment: { commitmentHex: PAID_COMMITMENT, value: VALUE, assetId: 0 },
            storageKey: commitmentLeafIndexKey(PAID_COMMITMENT),
            memoStorageKey: commitmentMemoKey(PAID_COMMITMENT),
            memoStorageValue: encodeCommitmentMemo(PAID_MEMO),
        });
    });

    it('names a wrong amount or asset, and gives no keys to read', () => {
        const amount = handle(request({ value: '1' }));
        expect(amount).toMatchObject({ ok: false, reason: 'wrong-amount' });
        expect(amount).not.toHaveProperty('storageKey');
        expect(handle(request({ assetId: '3' }))).toMatchObject({
            ok: false,
            reason: 'wrong-asset',
        });
    });

    it('refuses a proof for another payee or with another message key', () => {
        expect(handle(request(ALICE))).toEqual({ ok: false, reason: 'invalid-proof' });
        expect(handle(request({ proof: WRONG_KEY_PROOF }))).toEqual({
            ok: false,
            reason: 'invalid-proof',
        });
    });

    it('a malformed REQUEST is an error, never a refused customer', () => {
        for (const bad of [
            null,
            'x',
            [request()],
            { ...BOB, value: '1', assetId: '0' },
            request({ address: undefined }),
            request({ bundle: undefined }),
            request({ value: 1500 }),
            request({ value: '1.5' }),
            request({ value: '-1' }),
            request({ value: '01' }),
            request({ value: (1n << 128n).toString() }),
            request({ assetId: undefined }),
            request({ assetId: '4294967296' }),
            request({ address: 'orbpq1nope' }),
            request({ bundle: ALICE.bundle }),
            request({ bundle: BOB.bundle.slice(0, -2) }),
        ]) {
            expect(handle(bad), JSON.stringify(bad)).toHaveProperty('error');
        }
    });

    it('a hostile proof is a refusal, not a crash', () => {
        for (const proof of [
            '',
            'orbproof1:',
            'orbproof1:00',
            '\u0000'.repeat(100),
            'x'.repeat(100_000),
            PAID_PROOF.slice(0, -1) + (PAID_PROOF.endsWith('0') ? '1' : '0'),
        ]) {
            expect(handle(request({ proof }))).toEqual({ ok: false, reason: 'invalid-proof' });
        }
    });
});

describe('main (stdin → stdout, as the WASI module runs it)', () => {
    afterEach(() => {
        delete (globalThis as { Javy?: unknown }).Javy;
        vi.resetModules();
    });

    async function run(input: Uint8Array): Promise<unknown> {
        let offset = 0;
        let written = '';
        (globalThis as { Javy?: unknown }).Javy = {
            IO: {
                readSync(_fd: number, buffer: Uint8Array) {
                    const n = Math.min(buffer.length, input.length - offset, 1000);
                    buffer.set(input.subarray(offset, offset + n));
                    offset += n;
                    return n;
                },
                writeSync(_fd: number, buffer: Uint8Array) {
                    written += new TextDecoder().decode(buffer);
                    return buffer.length;
                },
            },
        };
        await import('../../wasm/main');
        return JSON.parse(written);
    }
    const json = (value: unknown) => new TextEncoder().encode(JSON.stringify(value));

    it('answers a request read in several chunks', async () => {
        expect(await run(json(request()))).toMatchObject({
            ok: true,
            payment: { commitmentHex: PAID_COMMITMENT },
        });
    });

    it('refuses input that is not JSON', async () => {
        expect(await run(new TextEncoder().encode('{nope'))).toEqual({
            error: 'input is not JSON',
        });
    });

    it('refuses deep nesting before parsing, which would overflow the stack', async () => {
        const deep = '['.repeat(8000) + ']'.repeat(8000);
        expect(await run(new TextEncoder().encode(deep))).toEqual({
            error: 'input nests deeper than 8',
        });
    });

    it('does not count brackets inside strings as nesting', async () => {
        const quoted = json({ ...request(), note: '['.repeat(100) });
        expect(await run(quoted)).toMatchObject({ ok: true });
    });

    it('refuses oversized input without parsing it', async () => {
        expect(await run(new Uint8Array(20_000).fill(0x20))).toEqual({
            error: 'input larger than 16384 bytes',
        });
    });
});
