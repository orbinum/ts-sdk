import { isEvmAddress } from '../evm';
import { evmToImplicitSubstrate } from './evm-to-implicit-substrate';

/** The AccountId32 hex the runtime derives from an EVM address; null when it is not one. */
export function evmToMappedAccountHex(address: string): string | null {
    return isEvmAddress(address) ? evmToImplicitSubstrate(address) : null;
}
