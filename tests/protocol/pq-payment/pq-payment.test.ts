import { readFileSync } from 'node:fs';
import { bech32m } from '@scure/base';
import { describe, expect, it } from 'vitest';
import { fromHex, toHex } from '../../../src/foundation';
import { checkPqRecipient, decodePqAddress, pqBundleHash } from '../../../src/protocol/pq-address';
import { openPqNote } from '../../../src/protocol/pq-memo';
import { pqMessage } from '../../helpers/pq-message';
import { pqNoteCommitment } from '../../../src/protocol/pq-note';
import {
    checkPqPaymentProof,
    decodePqPaymentProof,
    encodePqPaymentProof,
    verifyPqPaymentProof,
} from '../../../src/protocol/pq-payment';
import type { NoteTreeLookup } from '../../../src/protocol/chain-lookup';

/**
 * Post-quantum addresses, memos and payment proofs against `orbinum/crypto`'s vectors
 * (`vectors/address.json`, `vectors/memo.json`, copied under `tests/fixtures`): the
 * address and bundle of known roots, a self memo and a handshake sealed by the Rust
 * side, opened here. Then what must be refused: a substituted bundle, any byte of a memo
 * changed, a key for another message, a proof for another payee, a broken checksum, a
 * memo other than the one the chain stored.
 */
const fixture = (name: string) =>
    JSON.parse(readFileSync(new URL(`../../fixtures/${name}`, import.meta.url), 'utf8'));
const addresses = fixture('pq_address_vectors.json') as {
    cases: {
        root: string;
        account: number;
        owner: string;
        bundle: string;
        address: string;
        address_hash: string;
    }[];
};
const memos = fixture('pq_memo_vectors.json') as {
    note: { value: string; asset: number; blinding: string };
    self_channel: string;
    self_tags: string[];
    self_memo_n2: string;
    handshake: string;
    handshake_channel: string;
    channel_tag_1: string;
    bob_owner: string;
};
const hex = (bytes: Uint8Array) => toHex(bytes).slice(2);
const bobCase = addresses.cases.find((c) => c.root === '02'.repeat(32) && c.account === 0)!;
const aliceCase = addresses.cases.find((c) => c.root === '01'.repeat(32) && c.account === 0)!;
const bob = checkPqRecipient(bobCase.address, `0x${bobCase.bundle}`)!;
const expectedNote = {
    value: BigInt(memos.note.value),
    asset: memos.note.asset,
    blinding: `0x${memos.note.blinding}`,
};

describe('orbpq1 addresses', () => {
    it.each(addresses.cases.map((c) => [c.address, c] as const))(
        'decodes %s and its bundle',
        (_, c) => {
            expect(hex(decodePqAddress(c.address)!)).toBe(c.address_hash);
            expect(hex(pqBundleHash(fromHex(`0x${c.bundle}`)))).toBe(c.address_hash);
            expect(checkPqRecipient(c.address, `0x${c.bundle}`)?.owner).toBe(`0x${c.owner}`);
        }
    );

    it('gives the address back in its one lowercase spelling', () => {
        const upper = checkPqRecipient(bobCase.address.toUpperCase(), `0x${bobCase.bundle}`);
        expect(upper?.address).toBe(bobCase.address.toLowerCase());
    });

    it('refuses a substituted bundle, even one keeping the owner', () => {
        expect(checkPqRecipient(bobCase.address, `0x${aliceCase.bundle}`)).toBeNull();
        const swapped = fromHex(`0x${bobCase.bundle}`);
        swapped.set(fromHex(`0x${aliceCase.bundle}`).subarray(33), 33);
        expect(checkPqRecipient(bobCase.address, toHex(swapped))).toBeNull();
    });

    it('refuses another prefix, another version, bech32 without m, mixed case and garbage', () => {
        const words = bech32m.toWords(
            Uint8Array.from([1, ...fromHex(`0x${bobCase.address_hash}`)])
        );
        expect(decodePqAddress(bech32m.encode('orbpriv', words))).toBeNull();
        const v2 = bech32m.toWords(Uint8Array.from([2, ...fromHex(`0x${bobCase.address_hash}`)]));
        expect(decodePqAddress(bech32m.encode('orbpq', v2))).toBeNull();
        const mixed = bobCase.address.slice(0, 10) + bobCase.address.slice(10).toUpperCase();
        expect(decodePqAddress(mixed)).toBeNull();
        expect(decodePqAddress(bobCase.address.toUpperCase())).not.toBeNull();
        expect(decodePqAddress(bobCase.address.slice(0, -1) + 'q')).toBeNull();
        expect(decodePqAddress('orbpq1')).toBeNull();
    });

    it('refuses a bundle with a non-canonical owner, even under its own address', () => {
        const bundle = fromHex(`0x${bobCase.bundle}`);
        bundle.set([0x01, 0x00, 0x00, 0x7f], 1);
        const words = bech32m.toWords(Uint8Array.from([1, ...pqBundleHash(bundle)]));
        expect(checkPqRecipient(bech32m.encode('orbpq', words), toHex(bundle))).toBeNull();
    });
});

describe('memos, opened in TypeScript', () => {
    it("derives the Rust channel's tags and opens its self memo", () => {
        memos.self_tags.forEach((tag, n) =>
            expect(hex(pqMessage(memos.self_channel, n).tag)).toBe(tag)
        );
        const memo = fromHex(`0x${memos.self_memo_n2}`);
        expect(openPqNote(memo, pqMessage(memos.self_channel, 2).key)).toEqual(expectedNote);
        expect(openPqNote(memo, pqMessage(memos.self_channel, 1).key)).toBeNull();
    });

    it('opens the handshake note with message 0 of its channel', () => {
        expect(hex(pqMessage(memos.handshake_channel, 1).tag)).toBe(memos.channel_tag_1);
        const memo = fromHex(`0x${memos.handshake}`);
        expect(openPqNote(memo, pqMessage(memos.handshake_channel, 0).key)).toEqual(expectedNote);
    });

    it('refuses a memo with any byte the recipient reads changed', () => {
        const tagged = fromHex(`0x${memos.self_memo_n2}`);
        const key = pqMessage(memos.self_channel, 2).key;
        for (let i = 0; i < tagged.length; i++) {
            const bad = tagged.slice();
            bad[i]! ^= 1;
            expect(openPqNote(bad, key), `byte ${i}`).toBeNull();
        }
        const hs = fromHex(`0x${memos.handshake}`);
        const hsKey = pqMessage(memos.handshake_channel, 0).key;
        for (const i of [0, 1, 500, 1120, 1121, 1136, 1233, 1284, 1316]) {
            const bad = hs.slice();
            bad[i]! ^= 1;
            expect(openPqNote(bad, hsKey), `byte ${i}`).toBeNull();
        }
        for (const i of [1137, 1200, 1232]) {
            const other = hs.slice();
            other[i]! ^= 1;
            expect(openPqNote(other, hsKey), `recovery byte ${i}`).toEqual(expectedNote);
        }
    });
});

describe('orbproof1 payment proofs', () => {
    const commitment = pqNoteCommitment(
        expectedNote.value,
        0,
        `0x${memos.bob_owner}`,
        expectedNote.blinding
    );
    const proofFor = (memo: string, n: number, channel = memos.handshake_channel) =>
        encodePqPaymentProof({
            commitmentHex: commitment,
            messageKey: toHex(pqMessage(channel, n).key),
            memo: `0x${memo}`,
        });
    const proof = proofFor(memos.handshake, 0);
    const expected = { value: expectedNote.value, assetId: 0 };

    it('round-trips and checks a payment to Bob, the Bob of the memo vectors', () => {
        expect(bob.owner).toBe(`0x${memos.bob_owner}`);
        expect(decodePqPaymentProof(proof)?.commitmentHex).toBe(commitment);
        expect(checkPqPaymentProof(proof, { recipient: bob, expected })).toEqual({
            ok: true,
            payment: { commitmentHex: commitment, value: expectedNote.value, assetId: 0 },
        });
    });

    it('reports a real payment of another amount or asset as such', () => {
        expect(
            checkPqPaymentProof(proof, { recipient: bob, expected: { ...expected, value: 1n } })
        ).toMatchObject({
            ok: false,
            reason: 'wrong-amount',
        });
        expect(
            checkPqPaymentProof(proof, { recipient: bob, expected: { ...expected, assetId: 1 } })
        ).toMatchObject({
            ok: false,
            reason: 'wrong-asset',
        });
    });

    it('throws a TypeError for a recipient or expectation wired wrong', () => {
        expect(() =>
            checkPqPaymentProof(proof, {
                recipient: { ...bob, owner: '0x' + 'ff'.repeat(48) },
                expected,
            })
        ).toThrow(TypeError);
        expect(() =>
            checkPqPaymentProof(proof, {
                recipient: bob,
                expected: { ...expected, value: 1 as unknown as bigint },
            })
        ).toThrow(TypeError);
    });

    it('refuses another payee, another message key and a broken checksum', () => {
        const alice = checkPqRecipient(aliceCase.address, `0x${aliceCase.bundle}`)!;
        expect(checkPqPaymentProof(proof, { recipient: alice, expected })).toEqual({
            ok: false,
            reason: 'invalid-proof',
        });
        expect(
            checkPqPaymentProof(proofFor(memos.handshake, 1), { recipient: bob, expected })
        ).toEqual({
            ok: false,
            reason: 'invalid-proof',
        });
        const broken = proof.slice(0, -1) + (proof.endsWith('0') ? '1' : '0');
        expect(decodePqPaymentProof(broken)).toBeNull();
        expect(checkPqPaymentProof('orbproof1:00', { recipient: bob, expected })).toEqual({
            ok: false,
            reason: 'invalid-proof',
        });
    });

    const tree = (stored: { leafIndex: number; memo: string } | null): NoteTreeLookup => ({
        getMerkleProofByCommitment: async () => {
            if (!stored) throw new Error('commitment not found in tree');
            return { leafIndex: stored.leafIndex };
        },
        getFinalizedLeafIndex: async () => stored?.leafIndex ?? null,
        getCommitmentMemo: async () => (stored ? stored.memo : null),
    });

    it('verifies against the chain: landed with this memo, another memo, or not at all', async () => {
        const verify = (t: NoteTreeLookup) =>
            verifyPqPaymentProof(proof, { recipient: bob, tree: t, expected });
        expect(await verify(tree({ leafIndex: 7, memo: `0x${memos.handshake}` }))).toEqual({
            ok: true,
            payment: {
                commitmentHex: commitment,
                value: expectedNote.value,
                assetId: 0,
                leafIndex: 7,
            },
        });
        expect(await verify(tree({ leafIndex: 7, memo: `0x${memos.self_memo_n2}` }))).toEqual({
            ok: false,
            reason: 'invalid-proof',
        });
        expect(await verify(tree(null))).toMatchObject({ ok: false, reason: 'not-on-chain' });
    });
});
