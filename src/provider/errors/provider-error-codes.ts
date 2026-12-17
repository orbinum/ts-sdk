/**
 * The error codes a provider answers with, EIP-1193's and EIP-1474's, the same on
 * `window.orbinum` and on the EIP-1193 provider, so a dapp handles a rejection one way
 * whichever it called: `userRejected`, the user rejected the request; `unauthorized`,
 * the origin has not been granted what it asked for (connect first);
 * `unsupportedMethod`, not implemented; `disconnected`, no chain reachable;
 * `chainDisconnected`, the requested chain unreachable; `unrecognizedChain`, a
 * `wallet_switchEthereumChain` to a chain the wallet does not offer; `invalidParams`,
 * malformed params; `internal`, the wallet failed on its side.
 */
export const PROVIDER_ERROR_CODES = {
    userRejected: 4001,
    unauthorized: 4100,
    unsupportedMethod: 4200,
    disconnected: 4900,
    chainDisconnected: 4901,
    unrecognizedChain: 4902,
    invalidParams: -32602,
    internal: -32603,
} as const;
