/**
 * Post-quantum account keys (`AccountKeys`, runtime spec 27): the key registered for an
 * account, registering one, replacing it with the registered key's consent, locking classical signatures out, and whether classical keys
 * still sign. The key and its signatures stay in the wallet.
 */
export { AccountKeysModule } from './account-keys-module';
export { bindKey } from './bind-key';
export { classicalSignatures } from './classical-signatures';
export { getAccountKey } from './get-account-key';
export { isClassicalLocked } from './is-classical-locked';
export { lockClassical } from './lock-classical';
export type { KeyRotation } from './key-rotation';
export { rotateKey } from './rotate-key';
export { rotationNonce } from './rotation-nonce';
