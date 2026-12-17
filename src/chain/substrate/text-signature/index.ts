/**
 * Native extrinsics signed as readable text (runtime spec 21): an ed25519 account, or
 * an EVM account through `personal_sign`, signs a text the runtime renders again from
 * the whole payload, so the wallet shows exactly what is signed:
 *
 *     Orbinum transaction
 *     chain: 0x{genesis}
 *     action: {Pallet}.{call}
 *     {key}: {value}           (the call's lines: recipient, amount, staking and pools)
 *     expires: never | within {period} blocks
 *     nonce: {n}
 *     tip: {n} ORB             (a non-zero tip)
 *     payload: 0x{blake2_256(payload)}
 */
export { assertTextSignable } from './assert-text-signable';
export { callNameFrom, callNameIn } from './call-name';
export type { CallMetadata, CallName } from './call-name';
export { ecdsaTextSignPayload, getEcdsaTextSigner, recoverEip191 } from './ecdsa';
export type { PersonalSign } from './ecdsa';
export { getEd25519TextSigner, textSignPayload } from './ed25519';
export type { SignEd25519 } from './ed25519';
export { Ed25519TextSignatureError } from './ed25519-text-signature-error';
export {
    eip191Message,
    parseTransactionText,
    TAG_ECDSA_TEXT,
    TAG_ED25519_TEXT,
    TAG_ED25519_WRAPPED_TEXT,
    textMessage,
    wrapBytes,
} from './message';
export {
    assertExpectedGenesis,
    SIGNED_EXTENSIONS,
    signingPayload,
    ZERO_SIZED_EXTENSIONS,
} from './payload';
export type { PjsPayload } from './payload';
export {
    formatOrb,
    formatPercent,
    isTextSignable,
    MAX_LISTED_ACCOUNTS,
    shieldTextLines,
    summaryLines,
    textExpiry,
    textFingerprint,
    textHashFingerprint,
} from './summary';
