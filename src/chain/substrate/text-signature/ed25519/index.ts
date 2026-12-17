/**
 * A transaction signer for an ed25519 account (runtime spec 21). The runtime never
 * accepts a raw ed25519 signature over the signing payload: a key that signs arbitrary
 * bytes could be talked into authorising a transaction shown as a "login nonce". The
 * key signs the readable text instead, and the signature is checked locally against
 * both forms before it leaves, so another key or other bytes fail here rather than as
 * a `BadProof` on chain.
 */
export { getEd25519TextSigner } from './get-ed25519-text-signer';
export type { SignEd25519 } from './sign-ed25519';
export { textSignPayload } from './text-sign-payload';
