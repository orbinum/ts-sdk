/**
 * A transaction signer for an EVM account (runtime spec 21+): the wallet signs the same
 * readable text as an ed25519 account, with `personal_sign` (EIP-191), and the runtime
 * checks it for the account the EVM address maps to (`[h160 ‖ 0x00×12]`). The runtime
 * refuses the raw `Ecdsa` signature over `blake2_256(payload)`, since a wallet, MPC or
 * KMS that signs raw digests could be handed one: this text is the only way an EVM
 * account sends a native extrinsic. The signature is recovered locally before it
 * leaves, so another account or other bytes fail here rather than as a `BadProof`.
 */
export { ecdsaTextSignPayload } from './ecdsa-text-sign-payload';
export { getEcdsaTextSigner } from './get-ecdsa-text-signer';
export type { PersonalSign } from './personal-sign';
export { recoverEip191 } from './recover-eip191';
