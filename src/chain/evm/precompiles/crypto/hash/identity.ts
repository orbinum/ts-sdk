import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';

/** `data` copied back by the identity precompile (`0x…04`); mainly for gas benchmarking. */
export async function identity(
    evm: Pick<EvmClient, 'call'>,
    data: Uint8Array
): Promise<Uint8Array> {
    return fromHex(await evm.call(PRECOMPILE_ADDR.IDENTITY, toHex(data)));
}
