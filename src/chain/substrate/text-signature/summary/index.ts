/**
 * What the signed text shows of a transaction, as the runtime renders it
 * (`node/template/runtime/src/signature/text/summary/`): the call's name, the
 * recipient and amount of the calls that move ORB, what the staking and nomination
 * pool calls bond, pay to and back, when the transaction expires, its nonce, and a
 * non-zero tip. Any difference from the runtime's rendering makes the signature a
 * `BadProof`; the shared vectors pin both sides.
 */
export { shieldTextLines } from './details';
export { formatOrb, formatPercent, textFingerprint, textHashFingerprint } from './format';
export { isTextSignable } from './is-text-signable';
export { MAX_LISTED_ACCOUNTS } from './max-listed-accounts';
export { summaryLines } from './summary-lines';
export { textExpiry } from './text-expiry';
