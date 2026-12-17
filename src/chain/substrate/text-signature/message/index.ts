/**
 * The text an account signs, and the `<Bytes>` form an extension's `signRaw` signs for
 * it. The whole signing payload goes in: the `payload:` line binds the signature to
 * every byte, the summary to what the person sees.
 */
export { eip191Message } from './eip191-message';
export { parseTransactionText } from './parse-transaction-text';
export { isTransactionText, refuseTransactionText } from './refuse-transaction-text';
export { TAG_ECDSA_TEXT } from './tag-ecdsa-text';
export { TAG_ED25519_TEXT } from './tag-ed25519-text';
export { TAG_ED25519_WRAPPED_TEXT } from './tag-ed25519-wrapped-text';
export { textMessage } from './text-message';
export { wrapBytes } from './wrap-bytes';
