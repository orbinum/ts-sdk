/** What RLP encodes: a byte string, or a list of items. */
export type RlpInput = Uint8Array | readonly RlpInput[];
