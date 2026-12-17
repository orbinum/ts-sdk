/**
 * The least fee a private call with `gasLimit` pays: a spend's (`ShieldedPool.MinSpendFee`)
 * and the whole limit at `gasPrice`. The runtime prices gas at the base fee of the block
 * that admits the call, so pass a price with headroom (`EvmClient.getGasPrice`).
 */
export function privateCallMinFee(gasLimit: bigint, gasPrice: bigint, minSpendFee: bigint): bigint {
    return minSpendFee + gasLimit * gasPrice;
}
