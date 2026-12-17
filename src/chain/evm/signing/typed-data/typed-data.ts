import type { TypedDataField } from './typed-data-field';

/**
 * EIP-712 typed data, as `eth_signTypedData_v4` carries it (after `JSON.parse`).
 * `types` holds every struct type by name; `EIP712Domain` may be omitted and is then
 * derived from `domain`. Values arrive from a dapp as JSON, so integers may be
 * numbers, decimal strings or `0x` hex strings, and bytes are `0x` hex strings; the
 * encoder accepts each of those and refuses anything else, naming the field.
 */
export interface TypedData {
    types: Record<string, TypedDataField[]>;
    primaryType: string;
    domain: Record<string, unknown>;
    message: Record<string, unknown>;
}
