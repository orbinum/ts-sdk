/**
 * Which operation a precompile call performs: an ORB transfer to an AccountId32
 * through Balances. Named rather than left to the caller to derive from `fnSig`.
 */
export type PrecompileMethod = 'transfer' | 'transferKeepAlive';
