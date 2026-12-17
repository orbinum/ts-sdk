/**
 * Share pricing, as `staking::private` computes it, so a wallet can quote an entry or an
 * exit and pay the right fee without asking the chain per note.
 */
export { privateMinFeeShares } from './private-min-fee-shares';
export { privateOwnedValue } from './private-owned-value';
export { privatePartOf } from './private-part-of';
export { privateShareValue } from './private-share-value';
export { privateSharesFor } from './private-shares-for';
