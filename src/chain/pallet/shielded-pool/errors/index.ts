/**
 * Shielded-pool failures classified out of raw chain errors: pallet vocabulary, not
 * app policy. What each error MEANS for a wallet (resync, purge a note, retry) is
 * protocol knowledge, without which a ghost note reads as a generic failure and the
 * unspendable note stays in the vault; the words a person reads belong to the host.
 */
export { classifyChainError, isAlreadySpentError, isGhostNoteError } from './classify';
export { extractPalletError } from './extract-pallet-error';
export { KNOWN_PALLET_ERRORS } from './known-pallet-errors';
export type { PalletErrorKind } from './pallet-error-kind';
export { palletErrorKind } from './pallet-error-kind-of';
export {
    extractPoolRejection,
    POOL_REJECTIONS,
    poolRejectionKind,
    poolRejectionName,
} from './pool';
export type { PoolRejection } from './pool';
