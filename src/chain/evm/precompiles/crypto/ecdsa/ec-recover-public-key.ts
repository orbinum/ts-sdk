import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';
import { ecdsaInput } from './ecdsa-input';

/**
 * The full uncompressed public key an ECDSA signature recovers to (`0x…0401`): 64
 * bytes, X then Y, no `0x04` prefix. Input as for `ecRecover`.
 */
export async function ecRecoverPublicKey(
    evm: Pick<EvmClient, 'call'>,
    hash: Uint8Array,
    v: 27 | 28,
    r: Uint8Array,
    s: Uint8Array
): Promise<Uint8Array> {
    return fromHex(
        await evm.call(PRECOMPILE_ADDR.EC_RECOVER_PUBKEY, toHex(ecdsaInput(hash, v, r, s)))
    );
}
