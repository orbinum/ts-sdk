/**
 * The token standards as an EVM chain logs and answers them: event topics, getter
 * selectors, ABI words, and the transfers a log records (ERC-20, ERC-721, ERC-1155).
 * Pure: fetching receipts and calling contracts is the host's.
 */
export {
    decodeAbiAddressWord,
    decodeAbiString,
    decodeAbiUint,
    encodeAbiAddress,
    encodeAbiUint256,
} from './abi-words';
export { ERC_EVENT_TOPICS } from './erc-event-topics';
export { ercEventName } from './erc-event-name';
export { ERC_SELECTORS } from './erc-selectors';
export { decodeTokenTransfers } from './transfers';
export type { DecodedTokenTransfer, EvmLogLike } from './transfers';
