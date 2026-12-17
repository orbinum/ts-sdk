/**
 * Size bounds on what a page may send. A request crosses into the wallet from a page it
 * does not trust; these keep one request from costing more than it is worth to read,
 * before any of it is shown to the user.
 */
export { MAX_PLANCK } from './max-planck';
export { MAX_SIGN_MESSAGE_BYTES } from './max-sign-message-bytes';
export { MAX_TRANSACTION_DATA_BYTES } from './max-transaction-data-bytes';
export { MAX_TYPED_DATA_CHARS } from './max-typed-data-chars';
