import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';

/**
 * SHA3-256 as FIPS 202 standardises it, through the precompile (`0x…0400`): a 32-byte
 * digest. NOT Keccak-256: the two differ in padding, so Ethereum's `keccak256` gives a
 * different digest for the same input.
 */
export async function sha3Fips256(
    evm: Pick<EvmClient, 'call'>,
    data: Uint8Array
): Promise<Uint8Array> {
    return fromHex(await evm.call(PRECOMPILE_ADDR.SHA3_FIPS256, toHex(data)));
}
