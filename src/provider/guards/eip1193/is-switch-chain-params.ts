import type { HexString } from '../../values';
import { isHexQuantity } from '../values';
import { isRecord } from '../values';

/** `wallet_switchEthereumChain`'s params: `[{ chainId }]`, the EIP-155 id in hex. */
export function isSwitchChainParams(value: unknown): value is [{ chainId: HexString }] {
    return (
        Array.isArray(value) &&
        value.length === 1 &&
        isRecord(value[0]) &&
        isHexQuantity(value[0]['chainId'])
    );
}
