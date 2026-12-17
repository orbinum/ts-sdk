/**
 * EVM transaction request passed to an `EvmSigner` callback. `gasPrice` is an explicit
 * price in wei: omit it to let the wallet pick, which prices the transaction at the
 * bare base fee, enough to be evicted as `GasPriceTooLow` the moment the base fee
 * rises, stranding every later nonce from the account.
 */
export type EvmTxRequest = {
    to: string;
    data: string;
    value?: bigint;
    gasPrice?: bigint;
};
