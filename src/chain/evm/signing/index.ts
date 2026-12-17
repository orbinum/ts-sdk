/**
 * What an EVM account signs besides a transaction: the hashes, no key. A wallet signs
 * the 32 bytes these return with its secp256k1 key: EIP-191 for `personal_sign`,
 * EIP-712 for `eth_signTypedData_v4`.
 */
export { baseTypeOf } from './base-type-of';
export { encodeTypedDataType } from './encode-typed-data-type';
export { personalMessageHash } from './personal-message-hash';
export type { TypedData, TypedDataField } from './typed-data';
export { typedDataHash } from './typed-data-hash';
export { typedDataStructHash } from './typed-data-struct-hash';
export { typedDataTypeHash } from './typed-data-type-hash';
