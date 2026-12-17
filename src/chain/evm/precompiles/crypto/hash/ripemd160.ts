import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';

/** RIPEMD-160 of `data` through the precompile (`0x…03`): the 20-byte digest, taken from its 32-byte output. */
export async function ripemd160(
    evm: Pick<EvmClient, 'call'>,
    data: Uint8Array
): Promise<Uint8Array> {
    const raw = fromHex(await evm.call(PRECOMPILE_ADDR.RIPEMD160, toHex(data)));
    return raw.length >= 32 ? raw.slice(12, 32) : raw;
}
