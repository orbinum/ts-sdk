import { fromHex, toHex } from '../../../../../foundation';
import type { EvmClient } from '../../../client';
import { PRECOMPILE_ADDR } from '../../addresses';
import { ecdsaInput } from './ecdsa-input';

/**
 * The Ethereum address an ECDSA signature recovers to (ECRecover, `0x…01`), as
 * lowercase `0x` hex: the last 20 bytes of the 32-byte output; the zero address when
 * the output is short.
 */
export async function ecRecover(
    evm: Pick<EvmClient, 'call'>,
    hash: Uint8Array,
    v: 27 | 28,
    r: Uint8Array,
    s: Uint8Array
): Promise<string> {
    const raw = fromHex(
        await evm.call(PRECOMPILE_ADDR.EC_RECOVER, toHex(ecdsaInput(hash, v, r, s)))
    );
    if (raw.length < 32) return '0x' + '00'.repeat(20);
    return '0x' + toHex(raw.slice(12, 32)).slice(2);
}
