/**
 * Naming the positional fields of a decoded extrinsic or event. A node returns `arg0`,
 * `arg1`, … when metadata-based decoding is unavailable; these map those positions onto
 * the field names the pallets declare, so a caller reads `nullifier` instead of `arg2`.
 * Values are returned as decoded (amounts stay bigint or decimal text): rendering is
 * the host's.
 */
export { mapExtrinsicArgs } from './args';
export { mapEventData } from './events';
export type { FieldGet } from './field-get';
