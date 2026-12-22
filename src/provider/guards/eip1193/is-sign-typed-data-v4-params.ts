import type { HexString } from '../../values';
import { isEvmAddressShape } from '../values';
import { isRecord } from '../values';
import { MAX_TYPED_DATA_CHARS } from '../limits';

const RESERVED_KEYS: ReadonlySet<string> = new Set(['__proto__', 'constructor', 'prototype']);

/**
 * `eth_signTypedData_v4`'s params: `[address, typedData]`, the typed data as a JSON
 * string (the standard) or an object (some libraries), with the four members EIP-712
 * requires, `primaryType` one of its own `types`, and no type named `__proto__`,
 * `constructor` or `prototype`, which a plain-object lookup would resolve to `Object`'s. An object is measured and read as its JSON, so getters, cycles or a huge
 * payload are refused like an oversized string, and what is checked is what the wallet
 * will hash. Whether its values match its types is checked when it is hashed.
 */
export function isSignTypedDataV4Params(value: unknown): value is [HexString, string | object] {
    if (!Array.isArray(value) || value.length !== 2 || !isEvmAddressShape(value[0])) return false;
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
    if (!isRecord(typedData)) return false;
    const { types, primaryType } = typedData;
    return (
        isRecord(types) &&
        !Object.keys(types).some((key) => RESERVED_KEYS.has(key)) &&
        typeof primaryType === 'string' &&
        Object.hasOwn(types, primaryType) &&
        isRecord(typedData['domain']) &&
        isRecord(typedData['message'])
    );
}
