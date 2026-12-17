import type { HexString } from '../../values';
import { isEvmAddressShape } from '../values';
import { isRecord } from '../values';
import { MAX_TYPED_DATA_CHARS } from '../limits';

/**
 * `eth_signTypedData_v4`'s params: `[address, typedData]`, the typed data as a JSON
 * string (the standard) or an object (some libraries), with the four members EIP-712
 * requires. An object is measured and read as its JSON, so getters, cycles or a huge
 * payload are refused like an oversized string, and what is checked is what the wallet
 * will hash. Whether its values match its types is checked when it is hashed.
 */
export function isSignTypedDataV4Params(value: unknown): value is [HexString, string | object] {
    if (!Array.isArray(value) || value.length < 2 || !isEvmAddressShape(value[0])) return false;
    let json: unknown = value[1];
    if (typeof json !== 'string') {
        try {
            json = JSON.stringify(json);
        } catch {
            return false;
        }
    }
    if (typeof json !== 'string' || json.length > MAX_TYPED_DATA_CHARS) return false;
    let typedData: unknown;
    try {
        typedData = JSON.parse(json);
    } catch {
        return false;
    }
    return (
        isRecord(typedData) &&
        isRecord(typedData['types']) &&
        typeof typedData['primaryType'] === 'string' &&
        isRecord(typedData['domain']) &&
        isRecord(typedData['message'])
    );
}
