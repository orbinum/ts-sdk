import { keccak_256 } from '@noble/hashes/sha3.js';
import { concatBytes } from '@noble/hashes/utils.js';
import { checkTypedDataShape } from './check-typed-data-shape';
import type { TypedData, TypedDataField } from './typed-data';
import { typedDataStructHash } from './typed-data-struct-hash';

/**
 * The 32 bytes `eth_signTypedData_v4` signs:
 * `keccak256(0x19 0x01 ‖ domainSeparator ‖ hashStruct(primaryType, message))`.
 * `EIP712Domain` is taken from `types` when the dapp sent it, and otherwise derived
 * from the members `domain` has, in the order EIP-712 lists them. With
 * `primaryType: 'EIP712Domain'` the message part is left out, as the reference
 * implementations do. Typed data whose shape no honest dapp sends (see
 * `checkTypedDataShape`), or nested past 16 levels or past 4096 members in all, throws.
 */
const DOMAIN_FIELDS: TypedDataField[] = [
    { name: 'name', type: 'string' },
    { name: 'version', type: 'string' },
    { name: 'chainId', type: 'uint256' },
    { name: 'verifyingContract', type: 'address' },
    { name: 'salt', type: 'bytes32' },
];

export function typedDataHash(typedData: TypedData): Uint8Array {
    checkTypedDataShape(typedData);
    const types = {
        ...typedData.types,
        EIP712Domain:
            typedData.types['EIP712Domain'] ??
            DOMAIN_FIELDS.filter((field) => typedData.domain[field.name] !== undefined),
    };
    const domainSeparator = typedDataStructHash(
        'EIP712Domain',
        typedData.domain,
        types,
        'typedData.domain'
    );
    const parts = [Uint8Array.of(0x19, 0x01), domainSeparator];
    if (typedData.primaryType !== 'EIP712Domain') {
        parts.push(
            typedDataStructHash(
                typedData.primaryType,
                typedData.message,
                types,
                'typedData.message'
            )
        );
    }
    return keccak_256(concatBytes(...parts));
}
