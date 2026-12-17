import { keccak_256 } from '@noble/hashes/sha3.js';
import { encodeTypedDataType } from './encode-typed-data-type';
import type { TypedDataField } from './typed-data';

/** EIP-712 `typeHash`: `keccak256(encodeType(type))`. */
export function typedDataTypeHash(
    primaryType: string,
    types: Record<string, TypedDataField[]>
): Uint8Array {
    return keccak_256(new TextEncoder().encode(encodeTypedDataType(primaryType, types)));
}
