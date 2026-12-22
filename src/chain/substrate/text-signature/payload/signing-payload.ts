import { concatBytes } from '@noble/hashes/utils.js';
import { compactBn, u32 } from '@polkadot-api/substrate-bindings';
import { fromHex } from '../../../../foundation';
import type { PjsPayload } from './pjs-payload';
import { SIGNED_EXTENSIONS } from './signed-extensions';
import { ZERO_SIZED_EXTENSIONS } from './zero-sized-extensions';

/**
 * The signing payload the runtime verifies, rebuilt from the pjs JSON: the call, the
 * extension (era, nonce, tip, metadata-hash mode), then the implicit data (versions,
 * genesis, block, metadata hash). Never its blake2_256. Throws for any extension list
 * but the runtime's.
 *
 * SAFETY: pjs sets `mode` 1 only together with a `metadataHash`; a payload in mode 1
 * without one fails in `fromHex`, as a malformed payload should, rather than signing
 * without the hash.
 */
export function signingPayload(p: PjsPayload): Uint8Array {
    const extensions = p.signedExtensions.filter((id) => !ZERO_SIZED_EXTENSIONS.includes(id));
    if (extensions.join() !== SIGNED_EXTENSIONS.join()) {
        throw new Error(
            `Unexpected signed extensions [${p.signedExtensions.join(', ')}]: an ed25519 ` +
                'account cannot sign for this runtime.'
        );
    }
    const withHash = p.mode === 1;
    return concatBytes(
        fromHex(p.method),
        fromHex(p.era),
        compactBn.enc(BigInt(p.nonce)),
        compactBn.enc(BigInt(p.tip)),
        Uint8Array.of(withHash ? 1 : 0),
        u32.enc(Number(BigInt(p.specVersion))),
        u32.enc(Number(BigInt(p.transactionVersion))),
        fromHex(p.genesisHash),
        fromHex(p.blockHash),
        withHash
            ? concatBytes(Uint8Array.of(1), fromHex(p.metadataHash as string))
            : Uint8Array.of(0)
    );
}
