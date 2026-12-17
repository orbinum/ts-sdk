/**
 * What an EVM call or create pays and spends, as `EVM.call` and `EVM.create` take it.
 *
 * `value`: wei sent with it (default 0). `gasLimit`: gas it may spend. `maxFeePerGas`: at
 * least the chain's base fee. `maxPriorityFeePerGas`: the tip, none by default. `nonce`:
 * the source's EVM nonce, the chain's own when left out.
 */
export type EvmGas = {
    value?: bigint | undefined;
    gasLimit: bigint;
    maxFeePerGas: bigint;
    maxPriorityFeePerGas?: bigint | undefined;
    nonce?: bigint | undefined;
};
