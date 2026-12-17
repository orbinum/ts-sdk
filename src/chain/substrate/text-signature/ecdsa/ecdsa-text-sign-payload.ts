import { concatBytes } from '@noble/hashes/utils.js';
import type { SignPayload } from 'polkadot-api/pjs-signer';
import { fromHex, toHex } from '../../../../foundation';
import { assertTextSignable } from '../assert-text-signable';
import { callNameFrom } from '../call-name';
import { Ed25519TextSignatureError } from '../ed25519-text-signature-error';
import { TAG_ECDSA_TEXT, textMessage } from '../message';
import { assertExpectedGenesis, signingPayload } from '../payload';
import { summaryLines } from '../summary';
import type { PersonalSign } from './personal-sign';
import { recoverEip191 } from './recover-eip191';

/**
 * The pjs `signPayload` of an EVM account: render the text, sign it, check it, tag it.
 * Given `expectedGenesis`, a transaction for another chain is refused before signing.
 */
export function ecdsaTextSignPayload(
    metadata: string,
    evmAddress: string,
    sign: PersonalSign,
    expectedGenesis?: string
): SignPayload {
    return async (p) => {
        assertExpectedGenesis(p.genesisHash, expectedGenesis);
        const call = fromHex(p.method);
        const name = callNameFrom(metadata, call);
        assertTextSignable(call, name);
        const summary = summaryLines(call, name, BigInt(p.tip), fromHex(p.era), BigInt(p.nonce));
        const text = textMessage(signingPayload(p), fromHex(p.genesisHash), summary);
        const signature = recoverEip191(fromHex(await sign(text)), text, evmAddress);
        if (!signature) {
            throw new Ed25519TextSignatureError(
                'The wallet signed with another account or other bytes; the transaction was not sent.'
            );
        }
        return {
            signature: toHex(concatBytes(Uint8Array.of(TAG_ECDSA_TEXT), signature)),
        };
    };
}
