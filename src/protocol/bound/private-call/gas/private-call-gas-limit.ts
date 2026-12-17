/**
 * The gas limit a call needs when its steps need `stepGas` each, in order (measured
 * with `estimatePrivateCallGas`). A step reports its gas net of refunds, which reach
 * at most a fifth of the gross, so every step but the last counts a quarter more, as
 * the runtime shares the limit.
 */
export function privateCallGasLimit(stepGas: readonly bigint[]): bigint {
    const last = stepGas.length - 1;
    return stepGas.reduce((sum, gas, i) => sum + gas + (i < last ? gas / 4n : 0n), 0n);
}
