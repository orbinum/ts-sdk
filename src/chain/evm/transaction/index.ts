/**
 * EVM transactions, built for signing: no key here. A wallet hashes with
 * `eip1559SigningHash`, signs the hash with its own key, and submits what
 * `serializeSignedEip1559` returns through `EvmClient.sendRawTransaction`.
 */
export { EIP1559_TRANSACTION_TYPE } from './eip1559-transaction-type';
export { eip1559SigningHash } from './eip1559-signing-hash';
export { quantityBytes, rlpEncode } from './rlp';
export type { RlpInput } from './rlp';
export { serializeSignedEip1559 } from './serialize-signed-eip1559';
export type { AccessListEntry, Eip1559Signature, Eip1559Transaction } from './types';
