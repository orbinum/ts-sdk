import { shake256 } from '@noble/hashes/sha3.js';
import { fromHex } from '../../src/foundation';

/**
 * A payer's side of a D6 channel, for building fixtures: `kdf` and message `n` of a
 * channel as `orbinum-memo` derives them. The SDK verifies with the message key a proof
 * carries and never derives one; the wallet does (`@orbinum/wallet-sdk`).
 */
const kdf = (label: string, ...parts: Uint8Array[]): Uint8Array => {
    const l = new TextEncoder().encode(label);
    const input = new Uint8Array(1 + l.length + parts.reduce((n, p) => n + p.length, 0));
    input[0] = l.length;
    input.set(l, 1);
    let at = 1 + l.length;
    for (const p of parts) {
        input.set(p, at);
        at += p.length;
    }
    return shake256(input, { dkLen: 32 });
};

export function pqMessage(ck0: string, n: number): { key: Uint8Array; tag: Uint8Array } {
    let ck = fromHex(ck0.startsWith('0x') ? ck0 : `0x${ck0}`);
    for (let i = 0; i < n; i++) ck = kdf('orbinum/v1/chain', ck);
    return {
        key: kdf('orbinum/v1/message-key', ck),
        tag: kdf('orbinum/v1/message-tag', ck).slice(0, 16),
    };
}
