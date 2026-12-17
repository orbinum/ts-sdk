import type { EvmTxRequest } from './evm-tx-request';

/** Callback that signs and submits an EVM transaction, returning the tx hash. */
export type EvmSigner = (tx: EvmTxRequest) => Promise<string>;
