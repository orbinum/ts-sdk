import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';

/** SHA-256 of `data` through the precompile (`0x…02`): a 32-byte digest. */
export async function sha256(evm: Pick<EvmClient, 'call'>, data: Uint8Array): Promise<Uint8Array> {
    return fromHex(await evm.call(PRECOMPILE_ADDR.SHA256, toHex(data)));
}
