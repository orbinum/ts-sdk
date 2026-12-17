import { encodeAddress } from '@polkadot/util-crypto';
import { fromHex } from '../../encoding';
import { ACCOUNT_ID_BYTES, ORBINUM_SS58_PREFIX } from '../account';
import { parseEvmAddress } from '../evm';

/**
 * The SS58 account the runtime derives from an EVM address (`H160 ++ [0x00; 12]`); null
 * on invalid input, including a mixed-case address whose EIP-55 checksum is wrong (a
 * typo there would otherwise map to someone else's account).
 */
export function evmToSubstrate(addr: string): string | null {
    const parsed = typeof addr === 'string' ? parseEvmAddress(addr) : null;
    if (!parsed) return null;
    const mapped = new Uint8Array(ACCOUNT_ID_BYTES);
    mapped.set(fromHex(parsed));
    try {
        return encodeAddress(mapped, ORBINUM_SS58_PREFIX);
    } catch {
        return null;
    }
}
