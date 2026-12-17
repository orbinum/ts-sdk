import { readFileSync } from 'node:fs';
import { base64urlnopad } from '@scure/base';
import { describe, expect, it } from 'vitest';
import {
    decodePqPaymentRequest,
    encodePqPaymentRequest,
    PQ_PAYMENT_REQUEST_SCHEME,
} from '../../../src/protocol/pq-request';

/**
 * `orbpay1:` requests against `orbinum/crypto`'s address vectors: one encodes and decodes back to the
 * checked payee, and every alteration is refused: another account's bundle under the address, a
 * byte of the bundle or the address changed, a cut or padded bundle, another scheme, extra parts.
 */
const vectors = JSON.parse(
    readFileSync(new URL('../../fixtures/pq_address_vectors.json', import.meta.url), 'utf8')
) as { cases: { root: string; account: number; owner: string; bundle: string; address: string }[] };
const [one, two] = vectors.cases as [(typeof vectors.cases)[0], (typeof vectors.cases)[0]];

describe('orbpay1 payment requests', () => {
    it('round-trips a payee and yields its owner', () => {
        const request = encodePqPaymentRequest({ address: one.address, bundle: one.bundle });
        expect(request.startsWith(`${PQ_PAYMENT_REQUEST_SCHEME}${one.address}:`)).toBe(true);
        expect(request.length).toBeLessThan(1800);
        expect(decodePqPaymentRequest(`  ${request}\n`)).toEqual({
            address: one.address,
            bundle: `0x${one.bundle}`,
            owner: `0x${one.owner}`,
        });
    });

    it('refuses to encode a bundle that is not the address’s', () => {
        expect(() =>
            encodePqPaymentRequest({ address: one.address, bundle: two.bundle })
        ).toThrow();
    });

    it('refuses any alteration', () => {
        const request = encodePqPaymentRequest({ address: one.address, bundle: one.bundle });
        const [, address, encoded] = request.split(':') as [string, string, string];
        const swapped = base64urlnopad.encode(Buffer.from(two.bundle, 'hex'));
        const flipped = Buffer.from(one.bundle, 'hex');
        flipped[40] = flipped[40]! ^ 1;
        for (const bad of [
            `orbpay1:${address}:${swapped}`,
            `orbpay1:${address}:${base64urlnopad.encode(flipped)}`,
            `orbpay1:${two.address}:${encoded}`,
            `orbpay1:${address}:${encoded.slice(0, -4)}`,
            `orbpay1:${address}:${encoded}=`,
            `orbpay2:${address}:${encoded}`,
            `orbpay1:${address}:${encoded}:1`,
            `pay me ${request}`,
            address,
            '',
        ])
            expect(decodePqPaymentRequest(bad)).toBeNull();
    });
});
