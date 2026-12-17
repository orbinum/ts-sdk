import { ed25519 } from '@noble/curves/ed25519.js';
import { concatBytes } from '@noble/hashes/utils.js';
import type { SignPayload } from 'polkadot-api/pjs-signer';
import { fromHex, toHex } from '../../../../foundation';
import { assertTextSignable } from '../assert-text-signable';
import { callNameFrom } from '../call-name';
import { Ed25519TextSignatureError } from '../ed25519-text-signature-error';
import { TAG_ED25519_TEXT, TAG_ED25519_WRAPPED_TEXT, textMessage, wrapBytes } from '../message';
import { assertExpectedGenesis, signingPayload } from '../payload';
import { summaryLines } from '../summary';
import type { SignEd25519 } from './sign-ed25519';

const SIGNATURE_BYTES = 64;

const tagFor = (sig: Uint8Array, text: Uint8Array, publicKey: Uint8Array): number | null => {
    if (ed25519.verify(sig, wrapBytes(text), publicKey)) return TAG_ED25519_WRAPPED_TEXT;
    if (ed25519.verify(sig, text, publicKey)) return TAG_ED25519_TEXT;
    return null;
};

/**
 * The pjs `signPayload` of an ed25519 account: renders the text with call names from
 * `metadata` (the runtime the transaction is built against), signs it, and returns the
 * tagged `OrbinumSignature`: `0x04` for a signature over the `<Bytes>`-wrapped text,
 * `0x03` for the bare text. Given `expectedGenesis`, a transaction for another chain
 * is refused before signing.
 */
export function textSignPayload(
    metadata: string,
    publicKey: Uint8Array,
    sign: SignEd25519,
    expectedGenesis?: string
): SignPayload {
    return async (p) => {
        assertExpectedGenesis(p.genesisHash, expectedGenesis);
        const call = fromHex(p.method);
        const name = callNameFrom(metadata, call);
        assertTextSignable(call, name);
        const summary = summaryLines(call, name, BigInt(p.tip), fromHex(p.era), BigInt(p.nonce));
        const text = textMessage(signingPayload(p), fromHex(p.genesisHash), summary);
        const sig = await sign(text);
        if (sig.length !== SIGNATURE_BYTES) {
            throw new Ed25519TextSignatureError(
                `The wallet returned a ${sig.length}-byte signature; ed25519 signatures are 64 bytes.`
            );
        }
        const tag = tagFor(sig, text, publicKey);
        if (tag === null) {
            throw new Ed25519TextSignatureError(
                'The wallet signed with another key or other bytes; the transaction was not sent.'
            );
        }
        return { signature: toHex(concatBytes(Uint8Array.of(tag), sig)) };
    };
}
