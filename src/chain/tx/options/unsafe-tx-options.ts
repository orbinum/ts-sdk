/**
 * Options for a call made through PAPI's untyped API. polkadot-api 3 infers options
 * per creator from the chain's signed extensions, which an untyped call has no
 * descriptors for, so a loose record is what that path passes.
 */
export type UnsafeTxOptions = Record<string, unknown>;
