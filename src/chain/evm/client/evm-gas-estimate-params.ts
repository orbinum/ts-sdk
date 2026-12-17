/** What `eth_estimateGas` is asked about: sender, target, calldata and value (`0x` hex wei). */
export type EvmGasEstimateParams = {
    from?: string;
    to: string;
    data?: string;
    value?: string;
};
