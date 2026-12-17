/**
 * Signs bytes with the account's ed25519 key: a wallet's `signRaw` (which signs them
 * inside `<Bytes>`), or a local keypair (which signs them as given).
 */
export type SignEd25519 = (message: Uint8Array) => Promise<Uint8Array>;
